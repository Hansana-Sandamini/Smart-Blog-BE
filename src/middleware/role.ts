import { NextFunction, Response } from "express";
import { Role } from "../models/user.model";
import { AuthRequest } from "./auth";

export const requireRole  = (roles: Role[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {

        if (!req.user) {
            return res.status(401).json({message: "Unauthorized"})
        }

        if (!req.user.roles?.includes(roles)) {
            return res.status(403).json({message: `Require ${roles} role`})
        }
        
        next()
    }
}

// [].includes
