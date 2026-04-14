# backend/init_test_data.py
"""
初始化测试数据脚本：用于生成测试用的评论和访问数据
"""
import os
import sys
from datetime import datetime, timedelta
from random import randint, choice

# 将当前目录添加到路径，以便导入 app
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app, db, Article, Comment, VisitLog, Friend

# 测试评论内容模板
COMMENT_TEMPLATES = [
    "写得太好了，学到了很多！",
    "感谢分享，非常有帮助。",
    "博主的文章质量真高，持续关注！",
    "这个解决方案正好是我需要的，谢谢！",
    "讲得很清楚，终于搞明白了。",
    "收藏了，以后还会来看。",
    "写得不错，期待更多文章。",
    "这个问题困扰我很久了，终于找到答案。",
    "博主太厉害了，膜拜！",
    "文章结构清晰，受益匪浅。",
    "正好需要这个，太及时了！",
    "已关注，期待更新。",
    "讲解得很详细，对新手很友好。",
    "这个思路很棒，学到了。",
    "感谢博主的分享，很有价值。",
]

COMMENT_AUTHORS = [
    "小明",
    "张三",
    "李四",
    "王五",
    "技术爱好者",
    "前端小白",
    "后端开发者",
    "全栈工程师",
    "程序员小王",
    "代码爱好者",
    "Bug Hunter",
    "开源贡献者",
]


def init_test_data():
    """初始化测试数据"""
    with app.app_context():
        print("🚀 开始初始化测试数据...")
        
        # 确保表已创建
        db.create_all()
        
        # 1. 获取所有文章
        articles = Article.query.all()
        if not articles:
            print("⚠️  没有找到文章，请先创建一些文章")
            return
        
        print(f"📄 找到 {len(articles)} 篇文章")
        
        # 2. 生成评论数据
        comment_count = Comment.query.count()
        if comment_count == 0:
            print("📝 生成评论数据...")
            for article in articles:
                # 每篇文章随机生成 0-5 条评论
                num_comments = randint(0, 5)
                for _ in range(num_comments):
                    # 随机生成过去 30 天内的日期
                    days_ago = randint(0, 30)
                    comment_date = (datetime.now() - timedelta(days=days_ago)).strftime("%Y-%m-%d %H:%M")
                    
                    comment = Comment(
                        article_slug=article.slug,
                        author=choice(COMMENT_AUTHORS),
                        content=choice(COMMENT_TEMPLATES),
                        date=comment_date
                    )
                    db.session.add(comment)
            
            db.session.commit()
            print(f"✅ 评论数据生成完成")
        else:
            print(f"✅ 已有 {comment_count} 条评论，跳过生成")
        
        # 3. 生成访问数据
        visit_count = VisitLog.query.count()
        if visit_count == 0:
            print("👀 生成访问数据...")
            # 生成过去 30 天的访问数据
            for i in range(30):
                date = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
                # 随机生成 50-500 的访问量
                daily_visits = randint(50, 500)
                visit_log = VisitLog(date=date, count=daily_visits)
                db.session.add(visit_log)
            
            db.session.commit()
            print(f"✅ 访问数据生成完成")
        else:
            print(f"✅ 已有 {visit_count} 天访问记录，跳过生成")
        
        # 4. 检查友链数据
        friend_count = Friend.query.count()
        if friend_count < 3:
            print("🤝 添加测试友链数据...")
            test_friends = [
                {
                    "name": "技术博客示例",
                    "desc": "一个分享技术干货的博客",
                    "url": "https://example-tech-blog.com",
                    "avatar": "",
                    "tags": ["tech", "blog"]
                },
                {
                    "name": "前端开发笔记",
                    "desc": "记录前端学习路上的点点滴滴",
                    "url": "https://frontend-notes.example.com",
                    "avatar": "",
                    "tags": ["frontend", "vue"]
                },
                {
                    "name": "后端架构师",
                    "desc": "专注后端架构设计与优化",
                    "url": "https://backend-arch.example.com",
                    "avatar": "",
                    "tags": ["backend", "architecture"]
                },
                {
                    "name": "开源爱好者",
                    "desc": "热爱开源，分享开源项目",
                    "url": "https://opensource-fan.example.com",
                    "avatar": "",
                    "tags": ["opensource", "github"]
                },
                {
                    "name": "程序员日常",
                    "desc": "记录程序员的日常生活",
                    "url": "https://dev-daily.example.com",
                    "avatar": "",
                    "tags": ["life", "dev"]
                }
            ]
            
            for friend_data in test_friends:
                friend = Friend(
                    name=friend_data["name"],
                    desc=friend_data["desc"],
                    url=friend_data["url"],
                    avatar=friend_data["avatar"],
                    tags=friend_data["tags"]
                )
                db.session.add(friend)
            
            db.session.commit()
            print(f"✅ 友链数据添加完成")
        else:
            print(f"✅ 已有 {friend_count} 个友链，跳过生成")
        
        # 5. 统计信息
        final_comment_count = Comment.query.count()
        final_visit_days = VisitLog.query.count()
        total_visits = db.session.query(db.func.sum(VisitLog.count)).scalar() or 0
        final_friend_count = Friend.query.count()
        
        print("\n📊 测试数据统计：")
        print(f"   - 文章数: {len(articles)}")
        print(f"   - 评论数: {final_comment_count}")
        print(f"   - 访问天数: {final_visit_days}")
        print(f"   - 总访问量: {total_visits}")
        print(f"   - 友链数: {final_friend_count}")
        print("\n✨ 测试数据初始化完成！")


if __name__ == "__main__":
    init_test_data()
