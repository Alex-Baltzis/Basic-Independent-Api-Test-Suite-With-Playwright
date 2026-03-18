import { APIRequestContext } from "@playwright/test";
import { CasesApiClient } from "./casesApiClient";
import { SessionApiClient } from "./sessionApiClient";  

export class CompleteApiClient {

    casesApiClient: CasesApiClient;
    sessionApiClient: SessionApiClient;

    constructor(
        private ctx: APIRequestContext,
        private baseURL: string,
    ) {
        this.casesApiClient = new CasesApiClient(ctx, baseURL);
        this.sessionApiClient = new SessionApiClient(ctx, baseURL);
    }
}
