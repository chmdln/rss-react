export type Person = {
    name: string; 
}

export type Movie = {
    uid: string;
    title: string;
    mainDirector: Person; 
    usReleaseDate: string;
  };