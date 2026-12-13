// Проверка: пользователь вошёл в систему
function isAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    return res.redirect('/login');
}

// Проверка: пользователь — администратор
function isAdmin(req, res, next) {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    
    // Если пользователь вошёл, но не админ
    if (req.session && req.session.user) {
        return res.status(403).render('403', {
            title: 'Доступ запрещён',
            message: 'У вас недостаточно прав для выполнения этого действия'
        });
    }
    
    // Если вообще не вошёл
    return res.redirect('/login');
}

module.exports = {
    isAuthenticated,
    isAdmin
};