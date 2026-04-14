"""
添加测试数据：评论和访问量统计
"""
from app import app, db, Comment, SiteStats
from datetime import datetime, timedelta
import random

def add_test_comments():
    """添加测试评论数据"""
    print("📝 正在添加测试评论...")
    
    test_comments = [
        ("blog-introduction-0", "小明", "这篇文章写得真好，学到了很多！"),
        ("blog-introduction-0", "访客A", "感谢分享，很有帮助~"),
        ("blog-introduction-1", "技术爱好者", "代码风格很棒，学习了！"),
        ("blog-introduction-2", "路人甲", "期待更多文章！"),
        ("blog-introduction-3", "小白", "讲解得很清晰，谢谢博主！"),
        ("how-to-add-color", "前端新手", "颜色搭配很漂亮！"),
        ("how-to-customize-blog", "设计师", "设计感很强，学习了~"),
        ("how-to-deploy-on-vps", "运维小哥", "部署教程很详细，感谢！"),
        ("blog-introduction-4", "读者B", "内容很充实，收藏了！"),
        ("blog-introduction-5", "新访客", "博客风格很独特~"),
        ("blog-introduction-6", "老粉丝", "一直关注，继续加油！"),
        ("blog-introduction-7", "技术宅", "干货满满！"),
        ("how-to-update-and-maintain", "开发者", "维护经验很宝贵！"),
        ("blog-introduction-0", "学生党", "正好需要这个教程！"),
        ("blog-introduction-1", "码农", "代码质量很高，学习了"),
    ]
    
    for article_slug, author, content in test_comments:
        comment = Comment(
            article_slug=article_slug,
            author=author,
            content=content,
            status='approved'
        )
        db.session.add(comment)
        print(f"   -> 添加评论: {author} -> {article_slug}")
    
    db.session.commit()
    print(f"✅ 已添加 {len(test_comments)} 条测试评论")


def init_site_stats():
    """初始化站点统计数据"""
    print("\n📊 正在初始化站点统计...")
    
    stats = db.session.get(SiteStats, 1)
    if not stats:
        stats = SiteStats()
        stats.id = 1
        stats.total_views = random.randint(1000, 5000)
        db.session.add(stats)
        print(f"   -> 初始化访问量: {stats.total_views}")
    else:
        stats.total_views = random.randint(1000, 5000)
        print(f"   -> 更新访问量: {stats.total_views}")
    
    db.session.commit()
    print("✅ 站点统计初始化完成")


if __name__ == "__main__":
    with app.app_context():
        print("🚀 开始添加测试数据...")
        db.create_all()
        add_test_comments()
        init_site_stats()
        print("\n✨ 测试数据添加完成！")
