import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class TmdbService {
    private key: string;
    //metodo construtor pra consumir a api do tmdb
    constructor() {
        this.key = process.env.TMDB_API_KEY as string;
    }

    //metodo para usar listas

    async getList(type: string, sort: string, page: string = "1"){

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

        for(const item of data.results){
            if(item.media_type === 'movie' || item.media_type === 'tv'){
                result.push(item)
            }
        }

        return result;
    }

    async getMovie(id: string){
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

    async getTv(id: string){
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

    
}
