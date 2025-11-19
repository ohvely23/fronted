const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

// 你的密钥
const jwtSecret = 'internManagementSystemSecretKey2023!@#';

// 1. 加密密码
async function testPassword() {
    try {
        const password = '123456';
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('=== 密码加密结果 ===');
        console.log('原始密码:', password);
        console.log('BCrypt加密:', hashedPassword);
        
        // 验证
        const isValid = await bcrypt.compare(password, hashedPassword);
        console.log('验证结果:', isValid);
        
        return hashedPassword;
    } catch (error) {
        console.error('密码加密错误:', error);
    }
}

// 2. 生成 JWT Token
function generateJWT() {
    const payload = {
        username: 'testuser',
        sub: 'testuser',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24小时
    };
    
    try {
        const token = jwt.sign(payload, jwtSecret, { algorithm: 'HS512' });
        console.log('\n=== JWT Token ===');
        console.log('Token:', token);
        
        // 验证 Token
        const decoded = jwt.verify(token, jwtSecret);
        console.log('解码内容:', decoded);
        
        return token;
    } catch (error) {
        console.error('JWT生成错误:', error);
        if (error.message.includes('secret key')) {
            console.log('⚠️  密钥长度可能不足，建议使用更长的密钥');
        }
    }
}

// 执行测试
async function main() {
    await testPassword();
    generateJWT();
}

main();