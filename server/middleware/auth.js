const jwt = require('jsonwebtoken');

const requireAuth = (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'garage_jwt_super_secret_key_2024_do_not_share');
            
            // Emulate Clerk's format for compatibility with existing controllers
            req.auth = { userId: decoded.id };
            req.user = decoded; // contains { id, role }
            
            return next();
        } catch (error) {
            console.error("JWT Error:", error.message);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }
    
    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const getUserRole = (req) => req.user?.role || 'Customer';

const checkRole = (roles) => {
    return (req, res, next) => {
        const userRole = getUserRole(req);

        if (roles.includes(userRole)) {
            next();
        } else {
            return res.status(403).json({
                message: `Access Denied: Requires ${roles.join(' or ')} role.`,
            });
        }
    };
};

const requireAdmin = checkRole(['Admin', 'Super Admin']);
const requireManager = checkRole(['Manager', 'Admin', 'Super Admin']);
const requireStaff = checkRole(['Employee', 'Manager', 'Admin', 'Super Admin']);
const requireEmployee = requireStaff;

module.exports = {
    requireAuth,
    checkRole,
    requireAdmin,
    requireManager,
    requireStaff,
    requireEmployee,
    getUserRole,
};
