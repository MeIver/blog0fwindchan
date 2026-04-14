# backend/init_legacy_data.py
"""
导入 legacy_data 中的文章数据到数据库
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app, db, Article, Category


def init_legacy_articles():
    """从 legacy_data 导入文章数据"""
    with app.app_context():
        print("🚀 开始导入 legacy 文章数据...")

        # 确保表已创建
        db.create_all()

        # 初始化默认分类
        default_categories = [
            ("frontend", "技术手记"),
            ("topics", "奇怪杂谈"),
            ("novels", "幻想物语")
        ]

        for slug, name in default_categories:
            cat = Category.query.filter_by(slug=slug).first()
            if not cat:
                print(f"🛠️ 正在初始化分类: {name} ({slug})...")
                new_cat = Category(slug=slug, name=name)
                db.session.add(new_cat)

        db.session.commit()

        # 读取 legacy 数据
        legacy_file = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'legacy_data', 'article', 'index.json')
        if not os.path.exists(legacy_file):
            print(f"⚠️  Legacy 数据文件不存在: {legacy_file}")
            return

        with open(legacy_file, 'r', encoding='utf-8') as f:
            legacy_data = json.load(f)

        # 导入文章
        article_count = 0
        for category_slug, articles in legacy_data.items():
            category = Category.query.filter_by(slug=category_slug).first()
            if not category:
                print(f"⚠️  分类不存在: {category_slug}")
                continue

            for article_data in articles:
                # 检查文章是否已存在
                existing = Article.query.filter_by(slug=article_data['id']).first()
                if existing:
                    print(f"⏭️  文章已存在: {article_data['title']}")
                    continue

                # 读取文章内容
                content_path = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'legacy_data', article_data['content'].lstrip('/'))
                content = ""
                if os.path.exists(content_path):
                    with open(content_path, 'r', encoding='utf-8') as f:
                        content = f.read()

                article = Article(
                    slug=article_data['id'],
                    uid=article_data['uid'],
                    title=article_data['title'],
                    date=article_data['date'],
                    content=content,
                    category_id=category.id
                )
                db.session.add(article)
                article_count += 1
                print(f"✅ 导入文章: {article_data['title']}")

        db.session.commit()
        print(f"\n✨ 成功导入 {article_count} 篇文章！")


if __name__ == "__main__":
    init_legacy_articles()
