import { Entity } from '../../entity';
import { FilterEntity } from '../../filter.entity';
import { MenuEntity } from '../menu/menu.entity';
import { RoleEntity } from '../role/role.entity';

export class RoleMenuEntity extends Entity {
    RoleId?: string;
    MenuId?: string;
    Method?: string;
    All?: boolean;
    Get?: boolean;
    Post?: boolean;
    Put?: boolean;
    Delete?: boolean;
    Approval?: boolean;
    Reject?: boolean;
    Export?: boolean;
    Import?: boolean;
    Print?: boolean;
    SiteId?: string;
    SitePath?: string;

    Menu?: MenuEntity = null;
    Role?: RoleEntity = null;

    constructor(entity: any = null) {
        super(entity);
    }
}

export class RoleMenuSearchEntity extends FilterEntity {
    RoleId?: string;
    MenuId?: string;
    Method?: string;
    All?: boolean;
    Get?: boolean;
    Post?: boolean;
    Put?: boolean;
    Delete?: boolean;
    Approval?: boolean;
    Reject?: boolean;
    Export?: boolean;
    Import?: boolean;
    Print?: boolean;
    SiteId?: string;
    SitePath?: string;

    Menu?: MenuEntity = null;
    Role?: RoleEntity = null;

    constructor(entity: any = null) {
        super(entity);
    }
}