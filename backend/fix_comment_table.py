"""
修复评论表结构脚本
删除旧的 comment 表，让 SQLAlchemy 重新创建完整的表结构
"""

from app import app, db

with app.app_context():
    # 删除旧的 comment 表（如果存在）
    db.session.execute(db.text("DROP TABLE IF EXISTS comment"))
    db.session.commit()
    print("已删除旧的 comment 表")
    
    # 重新创建所有表
    db.create_all()
    print("已重新创建 comment 表")
    
    # 验证表结构
    result = db.session.execute(db.text("PRAGMA table_info(comment)")).fetchall()
    print("\ncomment 表结构：")
    for row in result:
        print(f"  {row[1]}: {row[2]}")
    
    print("\n修复完成！请重启后端服务。")
