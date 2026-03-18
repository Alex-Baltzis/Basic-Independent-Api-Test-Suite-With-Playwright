import { Page } from "@playwright/test";
import { CreateTranscriptPage } from "./createTranscript.page";

export class EditTranscriptPage extends CreateTranscriptPage {
    url: string;

    constructor(page: Page, transcriptId: string) {
        super(page);
        this.url = `/admin/transcripts/${transcriptId}/edit`;
    }
}