import { CreateCaseRequest, UpdateCaseRequest } from "../../api/interfaces/requestInterfaces/cases";
import { Case } from "../entities/case";

export class caseMapper {
    public static toCreateCaseRequest(input: Case): CreateCaseRequest {
        return {
            name: input.name,
            owner: input.owner,
        };
    }

    public static toPatchCaseRequest(input: Case): UpdateCaseRequest {
        return {
            name: input.name,
            owner: input.owner,
        };
    }
}