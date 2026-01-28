/**
 * 下载完整的中国行政区划数据（省-市-区县三级）
 * 数据来源: https://github.com/modood/Administrative-divisions-of-China
 * 
 * 运行方式: node src/database/download-regions.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

const DATA_URL = 'https://raw.githubusercontent.com/modood/Administrative-divisions-of-China/master/dist/pca-code.json';
const OUTPUT_PATH = path.join(__dirname, 'data', 'regions-pca.json');

function downloadFile(url, outputPath) {
  return new Promise((resolve, reject) => {
    console.log('正在下载行政区划数据...');
    console.log('数据源:', url);
    
    const file = fs.createWriteStream(outputPath);
    
    https.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        // 处理重定向
        downloadFile(response.headers.location, outputPath)
          .then(resolve)
          .catch(reject);
        return;
      }
      
      if (response.statusCode !== 200) {
        reject(new Error(`下载失败: HTTP ${response.statusCode}`));
        return;
      }
      
      let totalBytes = 0;
      
      response.on('data', (chunk) => {
        totalBytes += chunk.length;
        process.stdout.write(`\r已下载: ${(totalBytes / 1024).toFixed(2)} KB`);
      });
      
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        console.log('\n下载完成!');
        console.log('文件保存至:', outputPath);
        
        // 验证JSON格式
        try {
          const data = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
          console.log(`数据验证成功: ${data.length} 个省级行政区`);
          
          // 统计数据量
          let cityCount = 0;
          let areaCount = 0;
          data.forEach(province => {
            if (province.children) {
              cityCount += province.children.length;
              province.children.forEach(city => {
                if (city.children) {
                  areaCount += city.children.length;
                }
              });
            }
          });
          console.log(`包含: ${cityCount} 个地级市, ${areaCount} 个区县`);
          resolve();
        } catch (e) {
          reject(new Error('JSON格式验证失败: ' + e.message));
        }
      });
      
      file.on('error', (err) => {
        fs.unlink(outputPath, () => {}); // 删除不完整的文件
        reject(err);
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

// 确保目录存在
const dataDir = path.dirname(OUTPUT_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

downloadFile(DATA_URL, OUTPUT_PATH)
  .then(() => {
    console.log('\n行政区划数据准备完成，可以运行 npm run seed 导入数据');
  })
  .catch((err) => {
    console.error('\n下载失败:', err.message);
    process.exit(1);
  });
