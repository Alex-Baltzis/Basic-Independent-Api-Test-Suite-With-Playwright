import { CreateCaseRequest } from '../../api/interfaces';
import { Case } from '../entities/case';


/**
 * Builder for creating isolated test case data.
 * Each invocation produces a unique name and owner to avoid cross-test interference.
 */
export class CaseBuilder {
  private case: Case;

  constructor() {
    this.case = new Case();
  }

  setName(name: string): this {
    this.case.name = name;
    return this;
  }

  setOwner(owner: string): this {
    this.case.owner = owner;
    return this;
  }

  setCreatedAt(createdAt: string): this {
    this.case.createdAt = createdAt;
    return this;
  }

  setUpdatedAt(updatedAt: string): this {
    this.case.updatedAt = updatedAt;
    return this;
  }

  setId(id: string): this {
    this.case.id = id;
    return this;
  }

  build(): Case {
    return this.case;
  }

  /** Convenience: create N unique cases sharing the same owner */
  static batchForOwner(owner: string, count: number): CreateCaseRequest[] {
    return Array.from({ length: count }, () =>
      new CaseBuilder().setOwner(owner).build(),
    );
  }
}
