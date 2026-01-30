// 使用JSON文件作为简单的数据库
const fs = require('fs');
const path = require('path');

// 数据库文件路径
const DB_PATH = path.join(__dirname, '../../data/documents.json');

// 确保数据目录存在
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 初始化数据库文件
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ documents: [] }));
}

// 读取文档数据
function readDocuments() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('读取文档数据失败:', error);
    return { documents: [] };
  }
}

// 保存文档数据
function saveDocuments(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('保存文档数据失败:', error);
    return false;
  }
}

// 主处理函数
exports.handler = async function(event, context) {
  // 设置CORS头部
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Content-Type': 'application/json'
  };

  // 处理OPTIONS请求（CORS预检）
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // 处理GET请求
  if (event.httpMethod === 'GET') {
    // 检查是否是ping请求
    if (event.queryStringParameters && event.queryStringParameters.action === 'ping') {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ status: 'ok', message: 'API is running' })
      };
    }

    // 获取所有文档
    const data = readDocuments();
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(data)
    };
  }

  // 处理POST请求（创建文档）
  if (event.httpMethod === 'POST') {
    try {
      const newDoc = JSON.parse(event.body);
      const data = readDocuments();
      
      // 生成新ID
      const newId = data.documents.length > 0 
        ? Math.max(...data.documents.map(d => d.id)) + 1 
        : 1;
      
      // 添加创建时间戳（如果不存在）
      if (!newDoc.createdAt) {
        newDoc.createdAt = Date.now();
      }
      
      // 设置ID
      newDoc.id = newId;
      
      // 添加到文档数组
      data.documents.unshift(newDoc);
      
      // 保存到文件
      if (saveDocuments(data)) {
        return {
          statusCode: 201,
          headers,
          body: JSON.stringify({ 
            success: true, 
            document: newDoc,
            message: '文档创建成功'
          })
        };
      } else {
        return {
          statusCode: 500,
          headers,
          body: JSON.stringify({ 
            success: false, 
            message: '保存文档失败'
          })
        };
      }
    } catch (error) {
      console.error('创建文档失败:', error);
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ 
          success: false, 
          message: '请求数据格式错误'
        })
      };
    }
  }

  // 处理PUT请求（更新文档）
  if (event.httpMethod === 'PUT') {
    try {
      const updatedDoc = JSON.parse(event.body);
      const data = readDocuments();
      
      // 查找文档索引
      const docIndex = data.documents.findIndex(doc => doc.id === updatedDoc.id);
      
      if (docIndex === -1) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ 
            success: false, 
            message: '文档不存在'
          })
        };
      }
      
      // 更新文档
      data.documents[docIndex] = updatedDoc;
      
      // 保存到文件
      if (saveDocuments(data)) {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ 
            success: true, 
            message: '文档更新成功'
          })
        };
      } else {
        return {
          statusCode: 500,
          headers,
          body: JSON.stringify({ 
            success: false, 
            message: '更新文档失败'
          })
        };
      }
    } catch (error) {
      console.error('更新文档失败:', error);
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ 
          success: false, 
          message: '请求数据格式错误'
        })
      };
    }
  }

  // 处理DELETE请求（删除文档）
  if (event.httpMethod === 'DELETE') {
    try {
      const { id } = JSON.parse(event.body);
      const data = readDocuments();
      
      // 过滤掉要删除的文档
      const initialLength = data.documents.length;
      data.documents = data.documents.filter(doc => doc.id !== id);
      
      // 检查是否删除了文档
      if (data.documents.length === initialLength) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ 
            success: false, 
            message: '文档不存在'
          })
        };
      }
      
      // 保存到文件
      if (saveDocuments(data)) {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ 
            success: true, 
            message: '文档删除成功'
          })
        };
      } else {
        return {
          statusCode: 500,
          headers,
          body: JSON.stringify({ 
            success: false, 
            message: '删除文档失败'
          })
        };
      }
    } catch (error) {
      console.error('删除文档失败:', error);
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ 
          success: false, 
          message: '请求数据格式错误'
        })
      };
    }
  }

  // 处理不支持的方法
  return {
    statusCode: 405,
    headers,
    body: JSON.stringify({ 
      success: false, 
      message: '方法不允许'
    })
  };
};