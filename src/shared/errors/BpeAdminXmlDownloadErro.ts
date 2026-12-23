export class BpeAdminXmlDownloadErro extends Error {
    readonly status: number;

    constructor(status: number, message: string) {
        super(message);
        this.name = "BpeAdminXmlDownloadErro";
        this.status = status;
    }
}
