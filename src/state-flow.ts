import { State } from './state.js';

export class StateFlow {
  protected static abbreviationsCache: Map<any, string[]> = new Map();
  protected static abbreviationsRegexCache: Map<any, string> = new Map();
  protected static namesCache: Map<any, string[]> = new Map();
  protected static namesRegexCache: Map<any, string> = new Map();
  protected static abbreviationByNameCache: Map<any, Record<string, string>> = new Map();
  protected static nameByAbbreviationCache: Map<any, Record<string, string>> = new Map();

  public static getAbbreviations(vocabulary: any = State): string[] {
    if ( this.abbreviationsCache.has(vocabulary) ) {
      return this.abbreviationsCache.get(vocabulary)!;
    }

    const abbreviations = Object.keys(vocabulary).filter(key => isNaN(Number(key)));

    this.abbreviationsCache.set(vocabulary, abbreviations);
    return abbreviations;
  }

  public static getCount(vocabulary: any = State): number {
    return this.getAbbreviations(vocabulary).length;
  }

  public static getNames(vocabulary: any = State): string[] {
    if ( this.namesCache.has(vocabulary) ) {
      return this.namesCache.get(vocabulary)!;
    }

    const names = this.getAbbreviations(vocabulary).map(key => vocabulary[ key ]);

    this.namesCache.set(vocabulary, names);

    return names;
  }

  public static getAbbreviationsRegex(vocabulary: any = State): string {
    if ( this.abbreviationsRegexCache.has(vocabulary) ) {
      return this.abbreviationsRegexCache.get(vocabulary)!;
    }

    const regex = this.getAbbreviations(vocabulary).join('|');

    this.abbreviationsRegexCache.set(vocabulary, regex);

    return regex;
  }

  public static getNamesRegex(vocabulary: any = State): string {
    if ( this.namesRegexCache.has(vocabulary) ) {
      return this.namesRegexCache.get(vocabulary)!;
    }

    const regex = this.getNames(vocabulary).join('|');

    this.namesRegexCache.set(vocabulary, regex);

    return regex;
  }

  public static getAbbreviationByNameMap(vocabulary: any = State): Record<string, string> {
    if ( this.abbreviationByNameCache.has(vocabulary) ) {
      return this.abbreviationByNameCache.get(vocabulary)!;
    }

    const map: Record<string, string> = {};

    for ( const key of this.getAbbreviations(vocabulary) ) {
      const name = vocabulary[ key ];
      const normalized = this.normalizeNameKey(name);

      if ( normalized ) {
        map[ normalized ] = key;
      }
    }

    this.abbreviationByNameCache.set(vocabulary, map);

    return map;
  }

  public static getNameByAbbreviationMap(vocabulary: any = State): Record<string, string> {
    if ( this.nameByAbbreviationCache.has(vocabulary) ) {
      return this.nameByAbbreviationCache.get(vocabulary)!;
    }

    const map: Record<string, string> = {};

    for ( const key of this.getAbbreviations(vocabulary) ) {
      map[ key.toLowerCase() ] = vocabulary[ key ];
    }

    this.nameByAbbreviationCache.set(vocabulary, map);

    return map;
  }

  public static getAbbreviation(name: string, lower: boolean = false, vocabulary: any = State): string | null {
    const normalized = this.normalizeNameKey(name);

    if ( ! normalized ) return null;

    const result = this.getAbbreviationByNameMap(vocabulary)[ normalized ] || null;

    if ( result === null ) return null;

    return lower ? result.toLowerCase() : result;
  }

  public static getName(abbreviation: string, lower: boolean = false, vocabulary: any = State): string | null {
    const normalized = abbreviation.toLowerCase();

    const result = this.getNameByAbbreviationMap(vocabulary)[ normalized ] || null;

    if ( result === null ) return null;

    return lower ? result.toLowerCase() : result;
  }

  public static getCityRegex(maxCityName: number = 30, defaultCity: string | null = null, vocabulary: any = State): string {
    const abbreviationsList = this.getAbbreviationsRegex(vocabulary);
    const namesList = this.getNamesRegex(vocabulary);

    if ( defaultCity === null ) {
      return `(?:(?:[\\w\\s-]{1,${ maxCityName }})\\,\\s?(?:${ abbreviationsList }|${ namesList }))`;
    }

    return `((?:(?:[\\w\\s-]{1,${ maxCityName }})\\,\\s?(?:${ abbreviationsList }|${ namesList }))|(${ defaultCity }))`;
  }

  public static getOriginRegex(maxCityName: number = 30, vocabulary: any = State): string {
    const abbreviationsList = this.getAbbreviationsRegex(vocabulary);
    const namesList = this.getNamesRegex(vocabulary);
    const cityRegex = this.getCityRegex(maxCityName, null, vocabulary);
    return `(${ cityRegex }|${ abbreviationsList }|${ namesList })`;
  }

  public static search(query: string, vocabulary: any = State): Record<string, string> {
    const q = query.trim().toLowerCase();

    if ( q === '' ) return {};

    const map = this.getNameByAbbreviationMap(vocabulary);
    const results: Record<string, string> = {};

    for ( const [ key, name ] of Object.entries(map) ) {
      if ( name.toLowerCase().includes(q) || key === q ) {
        results[ key ] = name;
      }
    }

    return results;
  }

  public static getRandom(vocabulary: any = State): { abbreviation: string, name: string } {
    const map = this.getNameByAbbreviationMap(vocabulary);
    const keys = Object.keys(map);
    const randomKey = keys[ Math.floor(Math.random() * keys.length) ]!;

    return {
      abbreviation : randomKey.toUpperCase(),
      name         : map[ randomKey ]!
    };
  }

  protected static normalizeNameKey(name: string): string | null {
    return  name
      // Squish multiple spaces into a single space, and remove any combining spaces.
      // \x{3164} and \x{1160} are special whitespace characters
      .trim().replace(/(\s|\u3164|\u1160)+/gu, ' ')
      .toLowerCase().replace(/[ -]/g, '_');
  }
}
