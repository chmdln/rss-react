import { searchMovies } from './api';

const mockMovies = [
  {
    uid: '14',
    title: 'Star Trek: Section 31',
    mainDirector: { name: 'Olatunde Osunsanmi' },
    usReleaseDate: '2024-12-31',
  },
  {
    uid: '5', 
    title: 'Star Trek V: The Final Frontier',
    mainDirector: { name: 'William Shatner, OC' },
    usReleaseDate: '1989-06-09',
  }
];

describe('searchMovies', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('calls fetch with the correct URL and method', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ movies: mockMovies }),
    } as Response);

    await searchMovies('Section 31');
    expect(fetch).toHaveBeenCalledWith(
      'https://stapi.co/api/v1/rest/movie/search?pageNumber=0',
      expect.objectContaining({
        method: 'POST',
      })
    );
  });

  it('sends the search term in the request body', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ movies: mockMovies }),
    } as Response);

    await searchMovies('Nemesis');
    const callArgs = vi.mocked(fetch).mock.calls[0][1];
    expect(callArgs?.body?.toString()).toBe('title=Nemesis');
  });

  it('returns movies on successful response', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ movies: mockMovies }),
    } as Response);

    const result = await searchMovies('Star trek');
    expect(result).toEqual({ movies: mockMovies });
  });

  it('throws an error when response is not ok', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
    } as Response);
    await expect(searchMovies('bad')).rejects.toThrow('Failed to fetch data');
  });

  it('throws when fetch itself fails', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('Network error'));
    await expect(searchMovies('bad')).rejects.toThrow('Network error');
  });
});