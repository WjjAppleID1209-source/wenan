// netlify/functions/documents.js
var fs = require("fs");
var path = require("path");
var DB_PATH = path.join(__dirname, "../../data/documents.json");
var dataDir = path.join(__dirname, "../../data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ documents: [] }));
}
function readDocuments() {
  try {
    const data = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("\u8BFB\u53D6\u6587\u6863\u6570\u636E\u5931\u8D25:", error);
    return { documents: [] };
  }
}
function saveDocuments(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error("\u4FDD\u5B58\u6587\u6863\u6570\u636E\u5931\u8D25:", error);
    return false;
  }
}
exports.handler = async function(event, context) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Content-Type": "application/json"
  };
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers,
      body: ""
    };
  }
  if (event.httpMethod === "GET") {
    if (event.queryStringParameters && event.queryStringParameters.action === "ping") {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ status: "ok", message: "API is running" })
      };
    }
    const data = readDocuments();
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(data)
    };
  }
  if (event.httpMethod === "POST") {
    try {
      const newDoc = JSON.parse(event.body);
      const data = readDocuments();
      const newId = data.documents.length > 0 ? Math.max(...data.documents.map((d) => d.id)) + 1 : 1;
      if (!newDoc.createdAt) {
        newDoc.createdAt = Date.now();
      }
      newDoc.id = newId;
      data.documents.unshift(newDoc);
      if (saveDocuments(data)) {
        return {
          statusCode: 201,
          headers,
          body: JSON.stringify({
            success: true,
            document: newDoc,
            message: "\u6587\u6863\u521B\u5EFA\u6210\u529F"
          })
        };
      } else {
        return {
          statusCode: 500,
          headers,
          body: JSON.stringify({
            success: false,
            message: "\u4FDD\u5B58\u6587\u6863\u5931\u8D25"
          })
        };
      }
    } catch (error) {
      console.error("\u521B\u5EFA\u6587\u6863\u5931\u8D25:", error);
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          message: "\u8BF7\u6C42\u6570\u636E\u683C\u5F0F\u9519\u8BEF"
        })
      };
    }
  }
  if (event.httpMethod === "PUT") {
    try {
      const updatedDoc = JSON.parse(event.body);
      const data = readDocuments();
      const docIndex = data.documents.findIndex((doc) => doc.id === updatedDoc.id);
      if (docIndex === -1) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({
            success: false,
            message: "\u6587\u6863\u4E0D\u5B58\u5728"
          })
        };
      }
      data.documents[docIndex] = updatedDoc;
      if (saveDocuments(data)) {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            success: true,
            message: "\u6587\u6863\u66F4\u65B0\u6210\u529F"
          })
        };
      } else {
        return {
          statusCode: 500,
          headers,
          body: JSON.stringify({
            success: false,
            message: "\u66F4\u65B0\u6587\u6863\u5931\u8D25"
          })
        };
      }
    } catch (error) {
      console.error("\u66F4\u65B0\u6587\u6863\u5931\u8D25:", error);
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          message: "\u8BF7\u6C42\u6570\u636E\u683C\u5F0F\u9519\u8BEF"
        })
      };
    }
  }
  if (event.httpMethod === "DELETE") {
    try {
      const { id } = JSON.parse(event.body);
      const data = readDocuments();
      const initialLength = data.documents.length;
      data.documents = data.documents.filter((doc) => doc.id !== id);
      if (data.documents.length === initialLength) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({
            success: false,
            message: "\u6587\u6863\u4E0D\u5B58\u5728"
          })
        };
      }
      if (saveDocuments(data)) {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            success: true,
            message: "\u6587\u6863\u5220\u9664\u6210\u529F"
          })
        };
      } else {
        return {
          statusCode: 500,
          headers,
          body: JSON.stringify({
            success: false,
            message: "\u5220\u9664\u6587\u6863\u5931\u8D25"
          })
        };
      }
    } catch (error) {
      console.error("\u5220\u9664\u6587\u6863\u5931\u8D25:", error);
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          message: "\u8BF7\u6C42\u6570\u636E\u683C\u5F0F\u9519\u8BEF"
        })
      };
    }
  }
  return {
    statusCode: 405,
    headers,
    body: JSON.stringify({
      success: false,
      message: "\u65B9\u6CD5\u4E0D\u5141\u8BB8"
    })
  };
};
//# sourceMappingURL=documents.js.map
