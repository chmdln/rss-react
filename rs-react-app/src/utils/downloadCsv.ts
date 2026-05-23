type Person = {
    name: string;
};

type MovieDetails = {
    uid: string;
    title: string;
    mainDirector: Person;
    usReleaseDate: string;
    screenplayAuthors: Person[];
    storyAuthors: Person[];
    directors: Person[];
    producers: Person[];
    performers: Person[];
    characters: Person[];
    detailsUrl: string; 
};
  
export function downloadCsv(items: MovieDetails[]): void {
    const headers = ['Title', 'Main Director', 'Release Date', 
        'Screenplay Authors', 'Story Authors', 'Directors', 
        'Producers', 'Performers', 'Characters', 'Url'
    ];
  
    const rows = items.map((movie) => [
        movie.title,
        movie.mainDirector?.name || 'Unknown',
        movie.usReleaseDate || 'Unknown',
        movie.screenplayAuthors?.map((p) => p.name).join(', ') || 'Unknown',
        movie.storyAuthors?.map((p) => p.name).join(', ') || 'Unknown',
        movie.directors?.map((p) => p.name).join(', ') || 'Unknown',
        movie.producers?.map((p) => p.name).join(', ') || 'Unknown',
        movie.performers?.map((p) => p.name).join(', ') || 'Unknown',
        movie.characters?.map((p) => p.name).join(', ') || 'Unknown',
        `${movie.detailsUrl || `${window.location.origin}/?details=${movie.uid}`}`,
    ]);
  
    const csvContent = [headers, ...rows]
    .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');
  
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
  
    const link = document.createElement('a');
    link.href = url;
    link.download = `${items.length}_items.csv`;
    link.click();
  
    URL.revokeObjectURL(url);
  }