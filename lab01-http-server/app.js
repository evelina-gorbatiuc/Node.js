const http = require('http');

const server = http.createServer((req, res) => {
    const now = new Date();
    const date = now.toLocaleDateString('ru-RU');
    const time = now.toLocaleTimeString('ru-RU').slice(0, 5);
    console.log(`${req.method} ${req.url} | ${date} ${time}`);

    if (req.method === 'GET' && req.url === '/') {
        res.end('Home page');
    }
    else if (req.method === 'GET' && req.url === '/about') {
        res.end('About page');
    }
    else if (req.method === 'GET' && req.url === '/student') {
        res.end('Gorbatiuc Evelina, group IA2403');
    }
    else if (req.method === 'GET' && req.url === '/api/student') {
        const student = {
            name: 'Gorbatiuc Evelina',
            group: 'IA2403',
            speciality: 'Applied Informatics'
        };
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(student));
    }
    else if (req.method === 'GET' && req.url === '/time') {
        res.end(`Current date and time: ${date} ${time}`);
    }
    else if (req.method === 'GET' && req.url === '/api/courses') {
        const courses = [
            { name: 'Node.js', teacher: 'Evelina', credits: 5 },
            { name: 'Databases', teacher: 'Gorbatiuc', credits: 4 },
            { name: 'Software Engineering', teacher: 'Nicolae', credits: 6 }
        ];
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(courses));
    }
    else if (req.method === 'GET' && req.url === '/joke') {
        res.end('i love my chatgpt');
    }
    else {
        res.statusCode = 404;
        res.end('404 - Page not found');
    }
});

server.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});