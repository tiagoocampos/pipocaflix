import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class TmdbService {
    private key: string;
    //metodo construtor pra consumir a api do tmdb
    constructor() {
        this.key = process.env.TMDB_API_KEY as string;
    }

    //metodo para usar listas

    async getList(type: string, sort: string, page: string = "1") {

        const types = ["movie", "tv"];
        const sorts = ["popular", "top_rated", "now_playing", "on_the_air"];

        if (!types.includes(type) || !sorts.includes(sort)) {
            throw new BadRequestException('Tipo ou ordenação inválidos')
        }

        const response = await fetch(`https://api.themoviedb.org/3/${type}/${sort}?api_key=${this.key}&language=pt-BR&page=${page}`);

        if (!response.ok) {
            throw new Error('Erro ao conectar com o TMDB')
        }

        return response.json();
    }

    async getTrending() {

        const response = await fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${this.key}&language=pt-BR`)

        if (!response.ok) {
            throw new Error('Erro ao conectar com o TMDB')
        }

        return response.json();
    }

    async search(query: string) {
        const response = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${this.key}&language=pt-BR&query=${encodeURIComponent(query)}`)

        if (!response.ok) {
            throw new Error('Erro ao conectar com o TMDB')
        }

        const data = await response.json();

        const result: any[] = [];

        for (const item of data.results) {
            if (item.media_type === 'movie' || item.media_type === 'tv') {
                result.push(item)
            }
        }

        return result;
    }

    async getMovie(id: string) {
        const response = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${this.key}&language=pt-BR&append_to_response=videos,credits,watch/providers&include_video_language=pt,en,null`);
        // O TMDB devolve 404 quando o id não existe
        if (response.status === 404) {
            throw new NotFoundException('Título não encontrado');
        }
        if (!response.ok) {
            throw new Error('Erro ao conectar com o TMDB')
        }

        return response.json();
    }

    async getTv(id: string) {
        const response = await fetch(`https://api.themoviedb.org/3/tv/${id}?api_key=${this.key}&language=pt-BR&append_to_response=videos,credits,watch/providers&include_video_language=pt,en,null`);
        // O TMDB devolve 404 quando o id não existe
        if (response.status === 404) {
            throw new NotFoundException('Título não encontrado');
        }
        if (!response.ok) {
            throw new Error('Erro ao conectar com o TMDB')
        }

        return response.json();
    }

    // Lista de gêneros (Ação, Comédia...) de filmes ou de séries
    async getGenres(type: string) {
        const types = ["movie", "tv"];

        if (!types.includes(type)) {
            throw new BadRequestException('Tipo inválido')
        }

        const response = await fetch(`https://api.themoviedb.org/3/genre/${type}/list?api_key=${this.key}&language=pt-BR`)

        if (!response.ok) {
            throw new Error('Erro ao conectar com o TMDB')
        }

        return response.json();
    }

    // Filmes ou séries de um gênero
    async discover(type: string, genre: string, sort: string = "popularity.desc", page: string = "1") {
        const types = ["movie", "tv"];
        const sorts = ["popularity.desc", "vote_average.desc"]

        if (!types.includes(type)) {
            throw new BadRequestException('Tipo inválido')
        }

        if (!sorts.includes(sort)) {
            throw new BadRequestException('Ordenação inválida')
        }

        // só dígitos (aceita "28", recusa "", "abc", "0x1c", "-5")
        if (!/^\d+$/.test(genre)) {
            throw new BadRequestException('Gênero inválido')
        }

        if (!/^\d+$/.test(page)) {
            throw new BadRequestException('Página inválida')
        }

        // sem isso, "mais bem avaliados" traz títulos com 1 voto e nota 10
        let extra = "";
        if (sort === "vote_average.desc") {
            extra = "&vote_count.gte=200";
        }

        const response = await fetch(`https://api.themoviedb.org/3/discover/${type}?api_key=${this.key}&language=pt-BR&sort_by=${sort}&with_genres=${genre}&page=${page}${extra}`)

        if (!response.ok) {
            throw new Error('Erro ao conectar com o TMDB')
        }

        return response.json();
    }

}