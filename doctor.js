const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();
const port = 3000;

// 🔴 必须替换：这里填入你刚才测试成功的 DeepSeek 密钥
const myKey = process.env.DEEPSEEK_API_KEY;

// 配置 DeepSeek 客户端
const client = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: myKey
});

// 中间件配置
app.use(cors()); // 允许网页跨域访问
app.use(express.json()); // 允许解析 JSON 数据

// 🏥 核心业务：开设 '/ask-doctor' 窗口
app.post('/ask-doctor', async (req, res) => {
  // 1. 从前台接收数据
  const { age, bmi } = req.body;
  
  console.log(`收到新挂号: ${age}岁, BMI: ${bmi}`);

  try {
    // 2. 转身去问 DeepSeek 医生
    const completion = await client.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "你是一位严谨但亲切的内分泌医生，同时也是一位专业且经验丰富的营养师。请根据用户的 BMI 和年龄，给出 3 条抗衰建议。要求：语气亲切，不生硬。建议必须包含：1. 具体的食物选择及样例食谱推荐；2. 运动计划；3. 针对性的补剂建议。"
        },
        {
          role: "user",
          content: `我是一名男性，今年 ${age} 岁，BMI 是 ${bmi}。请给我抗衰建议。`
        }
      ],
      model: "deepseek-chat",
    });

    const advice = completion.choices[0].message.content;

    // 3. 把医生的药方传回给前台（网页）
    res.json({ 
      success: true, 
      data: advice 
    });

  } catch (error) {
    console.error("医生掉线了:", error);
    res.status(500).json({ success: false, message: "诊所繁忙，请稍后再试" });
  }
});

// 启动诊所
app.listen(port, () => {
  console.log(`抗衰诊所正在运行，挂号窗口已开启: http://localhost:${port}/ask-doctor`);
});