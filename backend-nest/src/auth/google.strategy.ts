import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-google-oauth20";
import googleOauthConfig from "./config/google-oauth.config";
import type { ConfigType } from "@nestjs/config";
import { AuthService } from "./auth.service";

// Estratégia "google" (é o nome usado pelo AuthGuard('google'))
@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy) {
    constructor(
        @Inject(googleOauthConfig.KEY) private googleConfiguration: ConfigType<typeof googleOauthConfig>,
        private authService: AuthService
    ) {
        super({
            clientID: googleConfiguration.clientId ?? '',
            clientSecret: googleConfiguration.clientSecret ?? '',
            callbackURL: googleConfiguration.callbackUrl ?? '',
            scope: ["email", "profile"],
        })
    }

    // O Passport chama este método depois do login no Google.
    // O que for retornado aqui vira req.user
    async validate(accessToken: string, refreshToken: string, profile: any) {
        if (!profile.emails || profile.emails.length === 0) {
            throw new UnauthorizedException('Google não retornou e-mail');
        }

        return this.authService.validateGoogleUser({
            googleId: profile.id,
            email: profile.emails[0].value,
            name: profile.displayName,
            avatarUrl: profile.photos?.[0]?.value,
        });
    }
}
