import { CaseBuilder } from "../builders/caseBuilder";
import { Case } from "../entities/case";
import { uniqueSuffix } from "../../helpers/generalHelpers";

export function randomNameAndOwnerCase(): Case {
    const caseBuilder = new CaseBuilder()
                          .setName(`name-${uniqueSuffix()}`)
                          .setOwner(`owner-${uniqueSuffix()}`)
    return caseBuilder.build();
}

export function randomNameOnlyCase(): Case {
    const caseBuilder = new CaseBuilder()
                          .setName(`name-${uniqueSuffix()}`)
    return caseBuilder.build();
}

export function randomOwnerOnlyCase(): Case {
    const caseBuilder = new CaseBuilder()
                          .setOwner(`owner-${uniqueSuffix()}`)
    return caseBuilder.build();
}

export function delayCase(): Case {
    const caseBuilder = new CaseBuilder()
                          .setName(`delay-name-${uniqueSuffix()}`)
                          .setOwner(`delay-owner-${uniqueSuffix()}`)
    return caseBuilder.build();
}

export function eventualConsistencyCase(): Case {
    const caseBuilder = new CaseBuilder()
                          .setName(`eventual-consistency-name-${uniqueSuffix()}`)
                          .setOwner(`eventual-consistency-owner-${uniqueSuffix()}`)
    return caseBuilder.build();
}

export function ownerExceeding100CharsCase(): Case {
    const caseBuilder = new CaseBuilder()
                          .setName(`owner-exceeding-100-chars-name-${uniqueSuffix()}`)
                          .setOwner(`o`.repeat(101))
    return caseBuilder.build();
}

export function nameExceeding200CharsCase(): Case {
    const caseBuilder = new CaseBuilder()
                          .setName(`a`.repeat(201))
                          .setOwner(`owner-${uniqueSuffix()}`)
    return caseBuilder.build();
}

export function cursorSameOwnerCase(timestamp: number): Case {
    const caseBuilder = new CaseBuilder()
                          .setName(`cursor-same-owner-name-${uniqueSuffix()}`)
                          // Timestamp to avoid collision on subsequent runs
                          .setOwner(`cursor-same-owner-owner-${timestamp}`)
    return caseBuilder.build();
}

export function filterSameOwnerCase(): Case {
    const caseBuilder = new CaseBuilder()
                          .setName(`filter-same-owner-name-${uniqueSuffix()}`)
                          .setOwner(`filter-same-owner-owner`)
    return caseBuilder.build();
}

export function sameNameDifferentOwnerCase(): Case {
    const caseBuilder = new CaseBuilder()
                          .setName(`same-name-different-owner-name-case`)
                          .setOwner(`same-name-different-owner-owner-${uniqueSuffix()}`)
    return caseBuilder.build();
}

