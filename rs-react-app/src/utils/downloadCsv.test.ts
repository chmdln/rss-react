import { downloadCsv } from './downloadCsv';
import { type Mock } from 'vitest'; 

const mockMovie = {
  uid: 'MOMA0000001',
  title: 'Star Trek: The Motion Picture',
  mainDirector: { name: 'Robert Wise' },
  usReleaseDate: '1979-12-07',
  screenplayAuthors: [{ name: 'Harold Livingston' }],
  storyAuthors: [{ name: 'Alan Dean Foster' }],
  directors: [{ name: 'Robert Wise' }],
  producers: [{ name: 'Gene Roddenberry' }],
  performers: [{ name: 'William Shatner' }, { name: 'Leonard Nimoy' }],
  characters: [{ name: 'James T. Kirk' }, { name: 'Spock' }],
  detailsUrl: 'http://localhost:5173/?page=1&details=MOMA0000001',
};

describe('downloadCsv', () => {
let createObjectURLMock: Mock<() => string>;
let revokeObjectURLMock: Mock<() => void>;
let clickMock: Mock<() => void>;
let linkElement: HTMLAnchorElement;

  beforeEach(() => {
    createObjectURLMock = vi.fn(() => 'blob:mock-url') as Mock<() => string>;
    revokeObjectURLMock = vi.fn() as Mock<() => void>;
    clickMock = vi.fn() as Mock<() => void>;


    URL.createObjectURL = createObjectURLMock as typeof URL.createObjectURL;
    URL.revokeObjectURL = revokeObjectURLMock as typeof URL.revokeObjectURL;    

    linkElement = document.createElement('a');
    linkElement.click = clickMock;
    vi.spyOn(document, 'createElement').mockReturnValue(linkElement);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('File download mechanics', () => {
    it('calls URL.createObjectURL with a Blob', () => {
      downloadCsv([mockMovie]);
      expect(createObjectURLMock).toHaveBeenCalledWith(expect.any(Blob));
    });

    it('calls URL.revokeObjectURL after download', () => {
      downloadCsv([mockMovie]);
      expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:mock-url');
    });

    it('sets correct href on the link', () => {
      downloadCsv([mockMovie]);
      expect(linkElement.href).toBe('blob:mock-url');
    });

    it('sets download filename with item count', () => {
      downloadCsv([mockMovie]);
      expect(linkElement.download).toBe('1_items.csv');
    });

    it('sets download filename reflecting multiple items', () => {
      const twoMovies = [mockMovie, { ...mockMovie, uid: 'MOMA0000002' }];
      downloadCsv(twoMovies);
      expect(linkElement.download).toBe('2_items.csv');
    });

    it('calls click on the link element', () => {
      downloadCsv([mockMovie]);
      expect(clickMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('CSV content', () => {
    function getCsvContent(): string {
      const blob = createObjectURLMock.mock.calls[0][0] as Blob;
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsText(blob);
      }) as unknown as string;
    }

    async function getParsedCsv(): Promise<string[][]> {
      const blob = createObjectURLMock.mock.calls[0][0] as Blob;
      const text = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsText(blob);
      });
      return text
        .split('\n')
        .map((row) =>
          row.split(',').map((cell) => cell.replace(/^"|"$/g, ''))
        );
    }

    it('includes correct headers', async () => {
      downloadCsv([mockMovie]);
      const rows = await getParsedCsv();
      expect(rows[0]).toEqual([
        'Title',
        'Main Director',
        'Release Date',
        'Screenplay Authors',
        'Story Authors',
        'Directors',
        'Producers',
        'Performers',
        'Characters',
        'Url',
      ]);
    });

    it('includes movie title in CSV', async () => {
      downloadCsv([mockMovie]);
      const rows = await getParsedCsv();
      expect(rows[1][0]).toBe('Star Trek: The Motion Picture');
    });

    it('includes main director name', async () => {
      downloadCsv([mockMovie]);
      const rows = await getParsedCsv();
      expect(rows[1][1]).toBe('Robert Wise');
    });

    it('includes release date', async () => {
      downloadCsv([mockMovie]);
      const rows = await getParsedCsv();
      expect(rows[1][2]).toBe('1979-12-07');
    });

    it('includes details URL', async () => {
      downloadCsv([mockMovie]);
      const rows = await getParsedCsv();
      const lastCell = rows[1][rows[1].length - 1];
      expect(lastCell).toBe(
        'http://localhost:5173/?page=1&details=MOMA0000001'
      );
    });

    it('uses window.location.origin as fallback when detailsUrl is empty', async () => {
      downloadCsv([{ ...mockMovie, detailsUrl: '' }]);
      const rows = await getParsedCsv();
      const lastCell = rows[1][rows[1].length - 1];
      expect(lastCell).toBe(`${window.location.origin}/?details=MOMA0000001`);
    });

    it('uses "Unknown" for missing mainDirector name', async () => {
      downloadCsv([{ ...mockMovie, mainDirector: { name: '' } }]);
      const rows = await getParsedCsv();
      expect(rows[1][1]).toBe('Unknown');
    });

    it('uses "Unknown" for empty arrays', async () => {
      downloadCsv([{ ...mockMovie, screenplayAuthors: [], storyAuthors: [] }]);
      const rows = await getParsedCsv();
      expect(rows[1][3]).toBe('Unknown');
      expect(rows[1][4]).toBe('Unknown');
    });

    it('escapes double quotes in cell values', async () => {
      downloadCsv([{ ...mockMovie, title: 'Star Trek: "The Final Frontier"' }]);
      const blob = createObjectURLMock.mock.calls[0][0] as Blob;
      const text = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsText(blob);
      });
      expect(text).toContain('"Star Trek: ""The Final Frontier"""');
    });

    it('generates correct number of rows including header', async () => {
      const twoMovies = [mockMovie, { ...mockMovie, uid: 'MOMA0000002' }];
      downloadCsv(twoMovies);
      const rows = await getParsedCsv();
      expect(rows).toHaveLength(3); // 1 header + 2 data rows
    });
  });
});