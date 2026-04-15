"""
数据库迁移脚本：添加新功能所需的字段和表
- Article 表添加 view_count, like_count 字段
- 创建 Tag 表和 article_tags 关联表
- 创建 ArticleLike 表
"""

import sqlite3
import os

def migrate_database():
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'blog.db')
    
    if not os.path.exists(db_path):
        print("数据库文件不存在，请先运行 app.py 创建数据库")
        return
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # 检查 article 表是否需要添加新列
        cursor.execute("PRAGMA table_info(article)")
        columns = [col[1] for col in cursor.fetchall()]
        
        if 'view_count' not in columns:
            print("添加 article.view_count 列...")
            cursor.execute("ALTER TABLE article ADD COLUMN view_count INTEGER DEFAULT 0")
        
        if 'like_count' not in columns:
            print("添加 article.like_count 列...")
            cursor.execute("ALTER TABLE article ADD COLUMN like_count INTEGER DEFAULT 0")
        
        # 创建 tag 表
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS tag (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(50) NOT NULL UNIQUE,
                slug VARCHAR(50) NOT NULL UNIQUE
            )
        """)
        print("确保 tag 表存在...")
        
        # 创建 article_tags 关联表
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS article_tags (
                article_id INTEGER NOT NULL,
                tag_id INTEGER NOT NULL,
                PRIMARY KEY (article_id, tag_id),
                FOREIGN KEY (article_id) REFERENCES article(id),
                FOREIGN KEY (tag_id) REFERENCES tag(id)
            )
        """)
        print("确保 article_tags 表存在...")
        
        # 创建 article_like 表
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS article_like (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                article_id INTEGER NOT NULL,
                user_hash VARCHAR(64) NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (article_id) REFERENCES article(id),
                CONSTRAINT unique_article_user_like UNIQUE (article_id, user_hash)
            )
        """)
        print("确保 article_like 表存在...")
        
        conn.commit()
        print("\n✅ 数据库迁移完成！")
        
    except Exception as e:
        conn.rollback()
        print(f"\n❌ 迁移失败: {e}")
        raise
    finally:
        conn.close()

if __name__ == "__main__":
    migrate_database()
