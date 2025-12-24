const { ClerkExpressWithAuth } = require('@clerk/clerk-sdk-node');

// Strict Auth Middleware (Ensures user is logged in)
const requireAuth = ClerkExpressWithAuth({});

// Role-based Authorization Middleware
const checkRole = (roles) => {
    return (req, res, next) => {
        const userRole = req.auth?.sessionClaims?.publicMetadata?.role || 'Admin';
        
        if (roles.includes(userRole)) {
            next();
        } else {
            return res.status(403).json({ message: `Access Denied: Requires ${roles.join(' or ')} role.` });
        }
    };
};

const requireAdmin = checkRole(['Admin', 'Super Admin']);
const requireEmployee = checkRole(['Employee', 'Manager', 'Admin', 'Super Admin']);

module.exports = { requireAuth, checkRole, requireAdmin, requireEmployee };
