import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TmdbService } from './tmdb.service';

// Cria uma "resposta falsa" do fetch, para não chamar o TMDB de verdade
function fakeResponse(data: any, ok = true, status = 200) {
  return { ok, status, json: async () => data } as Response;
}

describe('TmdbService unit tests', () => {
  let sut: TmdbService;
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    sut = new TmdbService();
    fetchSpy = jest.spyOn(global, 'fetch');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(sut).toBeDefined();
  });

  describe('getTrending', () => {
    it('should return the data from TMDB', async () => {
      const data = { results: [{ id: 1 }] };
      fetchSpy.mockResolvedValue(fakeResponse(data));

      const result = await sut.getTrending();

      expect(result).toStrictEqual(data);
      expect(fetchSpy.mock.calls[0][0]).toContain('/trending');
    });

    it('should throw an error when TMDB fails', async () => {
      fetchSpy.mockResolvedValue(fakeResponse({}, false, 500));

      await expect(sut.getTrending()).rejects.toThrow();
    });
  });

  describe('getList', () => {
    it('should call the right TMDB url', async () => {
      fetchSpy.mockResolvedValue(fakeResponse({ results: [] }));

      await sut.getList('movie', 'popular', '2');

      const url = fetchSpy.mock.calls[0][0];
      expect(url).toContain('/movie/popular');
      expect(url).toContain('page=2');
    });

    it('should use page 1 by default', async () => {
      fetchSpy.mockResolvedValue(fakeResponse({ results: [] }));

      await sut.getList('tv', 'top_rated');

      expect(fetchSpy.mock.calls[0][0]).toContain('page=1');
    });

    it('should throw BadRequestException for an invalid type', async () => {
      await expect(sut.getList('anime', 'popular')).rejects.toThrow(BadRequestException);
      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException for an invalid sort', async () => {
      await expect(sut.getList('movie', 'banana')).rejects.toThrow(BadRequestException);
      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });

  describe('search', () => {
    it('should return only movies and series', async () => {
      const data = {
        results: [
          { id: 1, media_type: 'movie' },
          { id: 2, media_type: 'person' },
          { id: 3, media_type: 'tv' },
        ],
      };
      fetchSpy.mockResolvedValue(fakeResponse(data));

      const result = await sut.search('matrix');

      expect(result).toStrictEqual([
        { id: 1, media_type: 'movie' },
        { id: 3, media_type: 'tv' },
      ]);
      expect(fetchSpy.mock.calls[0][0]).toContain('matrix');
    });

    it('should return an empty array when there are no results', async () => {
      fetchSpy.mockResolvedValue(fakeResponse({ results: [] }));

      expect(await sut.search('xyz')).toStrictEqual([]);
    });
  });

  describe('getMovie', () => {
    it('should return the movie details', async () => {
      const data = { id: 603, title: 'Matrix' };
      fetchSpy.mockResolvedValue(fakeResponse(data));

      const result = await sut.getMovie('603');

      expect(result).toStrictEqual(data);
      const url = fetchSpy.mock.calls[0][0];
      expect(url).toContain('/movie/603');
      expect(url).toContain('append_to_response');
    });

    it('should throw NotFoundException when TMDB returns 404', async () => {
      fetchSpy.mockResolvedValue(fakeResponse({}, false, 404));

      await expect(sut.getMovie('999999999')).rejects.toThrow(NotFoundException);
    });

    it('should throw an error when TMDB fails', async () => {
      fetchSpy.mockResolvedValue(fakeResponse({}, false, 500));

      await expect(sut.getMovie('603')).rejects.toThrow();
    });
  });

  describe('getTv', () => {
    it('should call the /tv/ url (and not /movie/)', async () => {
      fetchSpy.mockResolvedValue(fakeResponse({ id: 1396 }));

      await sut.getTv('1396');

      const url = fetchSpy.mock.calls[0][0];
      expect(url).toContain('/tv/1396');
      expect(url).not.toContain('/movie/');
    });

    it('should throw NotFoundException when TMDB returns 404', async () => {
      fetchSpy.mockResolvedValue(fakeResponse({}, false, 404));

      await expect(sut.getTv('999999999')).rejects.toThrow(NotFoundException);
    });
  });
});