const http = require('http');

// Helper to make requests
function makeRequest(path, method, body, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (token) {
            options.headers['Cookie'] = `token=${token}`;
        }
        if (body) {
            options.headers['Content-Length'] = Buffer.byteLength(body);
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ statusCode: res.statusCode, body: JSON.parse(data), headers: res.headers });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, body: data, headers: res.headers });
                }
            });
        });

        req.on('error', (e) => reject(e));
        if (body) req.write(body);
        req.end();
    });
}

async function testTaskFeatures() {
    try {
        console.log('--- Starting Backend Verification ---');

        // 1. Register/Login to get token (using a fresh user)
        const username = 'testuser_' + Date.now();
        const password = 'password123';

        console.log(`1. Registering user: ${username}`);
        await makeRequest('/auth/register', 'POST', JSON.stringify({ username, password }));

        console.log('2. Logging in...');
        const loginRes = await makeRequest('/auth/login', 'POST', JSON.stringify({ username, password }));

        // Extract token from Set-Cookie header
        const setCookie = loginRes.headers['set-cookie'];
        let token = '';
        if (setCookie) {
            token = setCookie[0].split(';')[0].split('=')[1];
        }

        if (!token) {
            console.error('Failed to get token from login');
            // For local dev without secure cookies, maybe it's just in the body? 
            // Implementation sets httpOnly cookie, so we must rely on cookie jar or just assume browser handles it.
            // Since we are using http module manually, we need to grab it.
            // The controller sets: res.cookie('token', token ...
            // So header is Set-Cookie: token=...
        }

        // 3. Create Task with new fields
        console.log('3. Creating task with Priority, Deadline, Category');
        const taskData = JSON.stringify({
            title: 'Complete Project',
            description: 'Finish the coding assignment',
            priority: 'high',
            deadline: '2023-12-31',
            category: 'Work'
        });

        // We need to pass the cookie back
        // The makeRequest helper doesn not support cookie jar, let's just cheat and pass it if we caught it, 
        // BUT the authMiddleware checks req.cookies.token. 
        // Note: The provided makeRequest needs to verify if it sends the cookie header correctly.
        // It sets 'Cookie': `token=${token}` which match the standard.

        const createRes = await makeRequest('/tasks', 'POST', taskData, token);
        console.log('Create Response:', createRes.statusCode, createRes.body);

        if (createRes.statusCode === 201 && createRes.body.priority === 'high') {
            console.log('SUCCESS: Task created with correct priority');
        } else {
            console.log('FAILURE: Task creation failed or missing fields');
        }

    } catch (error) {
        console.error('Test Error:', error);
    }
}

testTaskFeatures();
