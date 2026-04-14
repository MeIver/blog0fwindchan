# backend\app.py
import os
import uuid

from typing import Any, Dict, List, Optional, cast

from datetime import datetime, timedelta

from dotenv import load_dotenv  # 用于加载 .env 文件到环境变量

from flask import Flask, Response, jsonify, make_response, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

from werkzeug.security import (
    check_password_hash,
    generate_password_hash,
)

from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    create_refresh_token,
    jwt_required,
)

from sqlalchemy import JSON, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column


# ==========================================
# region 🌏环境,应用初始化
# ==========================================

# 将项目根目录下的 .env 文件加载到环境变量（如果存在）
load_dotenv()

# 创建 Flask 应用实例
import os
docker_static = 'C:/app/repo/frontend/dist'
if os.path.exists(docker_static):
    static_path = docker_static
else:
    basedir = os.path.dirname(os.path.abspath(__file__))
    static_path = os.path.join(basedir, '..', 'frontend', 'dist')
app = Flask(__name__, static_folder=static_path, static_url_path='/')

# 开启跨域支持（允许来自前端的跨域请求）
CORS(app)

# 配置数据库连接（此处使用 SQLite 文件数据库 blog.db）
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///blog.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# JWT（JSON Web Token）相关配置
# - 密钥从环境变量 `JWT_SECRET_KEY` 读取（建议在生产环境设置该变量）
# - Access Token 过期设置为 1 小时，Refresh Token 过期设置为 30 天
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=1)
app.config["JWT_REFRESH_TOKEN_EXPIRES"] = timedelta(days=30)

# 配置上传文件夹
# 存放在 backend/static/uploads 下
UPLOAD_FOLDER = os.path.join(app.root_path, 'static', 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

# 确保上传目录存在
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# 初始化扩展：JWT 管理器与 SQLAlchemy ORM
jwt = JWTManager(app)
db = SQLAlchemy(app)

# 辅助函数：检查文件扩展名
def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# endregion


# ==========================================
# region 📐数据库模型设计
# ==========================================


class User(db.Model):
    """
    管理员用户模型（用于后台管理员登录）

    字段说明：
    - id: 自增主键
    - username: 管理员用户名（唯一）
    - password_hash: 存储经过哈希处理的密码（不可逆）
    """

    # 为了防止报类型错误`没有名为“username”的参数`等，我们需要一个 __init__ 方法
    # 虽然 SQLAlchemy 会自动生成构造函数，但显式定义有助于类型检查和代码可读性
    def __init__(self, username: str):
        self.username = username


    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(256), nullable=False)

    def set_password(self, password: str) -> None:
        """使用 werkzeug 的 `generate_password_hash` 生成密码哈希并保存。"""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        """使用 `check_password_hash` 验证明文密码是否匹配已保存的哈希。"""
        return check_password_hash(self.password_hash, password)


class Category(db.Model):
    """
    文章分类表（例如：frontend、novels、topics 等）

    字段说明：
    - id: 自增主键
    - slug: 分类的短标识（用于路由/URL）
    - name: 分类展示名称
    - articles: 关联的文章列表（SQLAlchemy 关系）
    """

    # 依然是为了防止报类型错误，我们需要一个 __init__ 方法
    # 虽然 SQLAlchemy 会自动生成构造函数，但显式定义有助于类型检查和代码可读性
    def __init__(self, slug: str, name: str):
        self.slug = slug
        self.name = name

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(50), nullable=False)

    # `articles` 是与 Article 的一对多关系（Article.category_id -> Category.id）
    articles: Mapped[List["Article"]] = cast(
        Mapped[List["Article"]], db.relationship("Article", backref="category", lazy=True)
    )


class Article(db.Model):
    """
    存储文章相关字段的模型。

    字段说明：
    - slug: 文章在 URL/索引中的唯一标识（例如 `how-to-add-color`）
    - uid: 内部短 ID（用于编辑器生成的唯一标识，非必需）
    - title: 文章标题
    - date: 文章日期（字符串形式，例如 '2024-01-01'）
    - content: 文章正文内容（Markdown/HTML 原始文本）
    - category_id: 外键，指向 `Category.id`
    """

    # 依然是为了防止报类型错误，我们需要一个 __init__ 方法
    # 虽然 SQLAlchemy 会自动生成构造函数，但显式定义有助于类型检查和代码可读性
    def __init__(self, slug: str, title: str, date: str, content: Optional[str], category_id: int, uid: Optional[str] = None):
        self.slug = slug
        self.title = title
        self.date = date
        self.content = content
        self.category_id = category_id
        self.uid = uid

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    uid: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    date: Mapped[str] = mapped_column(String(20), nullable=False)
    content: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("category.id"), nullable=False)

    def to_dict_simple(self) -> Dict[str, Any]:
        """简化的字典表示，适用于文章索引展示。"""
        return {"id": self.slug, "uid": self.uid, "title": self.title, "date": self.date}


class Friend(db.Model):
    """
    友链（Friend）模型：用于展示站点友链列表。

    字段说明：
    - id: 自增主键
    - name: 友链名称
    - desc: 友链描述
    - url: 友链网址
    - avatar: 友链头像 URL
    - tags 使用 JSON 字段保存字符串数组（例如 ['dev', 'blog']）
    """

    # 依然是为了防止报类型错误，我们需要一个 __init__ 方法
    # 虽然 SQLAlchemy 会自动生成构造函数，但显式定义有助于类型检查和代码可读性
    def __init__(self, name: str, desc: Optional[str], url: Optional[str], avatar: Optional[str], tags: Optional[List[str]]):
        self.name = name
        self.desc = desc
        self.url = url
        self.avatar = avatar
        self.tags = tags

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    desc: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    url: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    avatar: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    tags: Mapped[Optional[List[str]]] = mapped_column(JSON, nullable=True)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": str(self.id),
            "name": self.name,
            "desc": self.desc,
            "url": self.url,
            "avatar": self.avatar,
            "tags": self.tags,
        }
    
class Sponsor(db.Model):
    """感谢投喂 (Sponsor) 模型，用于前端展示投喂大佬的列表。

    Attributes:
        id: 自增主键。
        name: 投喂大佬的名称。
        avatar: 大佬的头像统一资源定位符。
        url: 大佬的个人主页或相关链接。
        message: 大佬的留言或寄语。
        date: 投喂发生的日期，格式为 'YYYY-MM-DD'。
    """

    # 依然是为了防止报类型错误，我们需要一个 __init__ 方法
    # 虽然 SQLAlchemy 会自动生成构造函数，但显式定义有助于类型检查和代码可读性
    def __init__(self, name: str, avatar: Optional[str] = None, url: Optional[str] = None, message: Optional[str] = None, date: Optional[str] = None):
        self.name = name
        self.avatar = avatar
        self.url = url
        self.message = message
        self.date = date or datetime.now().strftime("%Y-%m-%d")

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    avatar: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    url: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    message: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    date: Mapped[Optional[str]] = mapped_column(String(20), nullable=False)

    def to_dict(self) -> Dict[str, Any]:
        """将投喂记录模型实例转换为字典格式。

        Returns:
            包含投喂记录各项属性的字典。
        """
        return {
            "id": self.id,
            "name": self.name,
            "avatar": self.avatar,
            "url": self.url,
            "message": self.message,
            "date": self.date
        }

class Artwork(db.Model):
    """
    插画 / 作品模型，用于前端展示个人插画或作品集。

    字段说明：
    - id: 自增主键
    - title: 作品标题
    - thumbnail: 缩略图 URL
    - fullsize: 全尺寸图片 URL
    - description: 作品描述
    - date: 作品创作日期（字符串形式）
    """

    # 依然是为了防止报类型错误，我们需要一个 __init__ 方法
    # 虽然 SQLAlchemy 会自动生成构造函数，但显式定义有助于类型检查和代码可读性
    def __init__(self, title: Optional[str], thumbnail: Optional[str], fullsize: Optional[str], description: Optional[str], date: Optional[str]):
        self.title = title
        self.thumbnail = thumbnail
        self.fullsize = fullsize
        self.description = description
        self.date = date

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    thumbnail: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    fullsize: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": str(self.id),
            "title": self.title,
            "thumbnail": self.thumbnail,
            "fullsize": self.fullsize,
            "description": self.description,
            "date": self.date,
        }
    
class Contribution(db.Model):
    """用于存储每日贡献度（提交次数）的模型，驱动热力图显示。

    Attributes:
        id: 自增主键。
        date: 贡献发生的日期，格式为 'YYYY-MM-DD'，具有唯一性。
        count: 当日的累计提交/更新次数。
    """

    def __init__(self, date: str, count: int = 1):
        """初始化贡献度记录。

        Args:
            date: 日期字符串。
            count: 初始计数值，默认为 1。
        """
        self.date = date
        self.count = count

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    date: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    count: Mapped[int] = mapped_column(Integer, default=0)

    def to_dict(self) -> Dict[str, Any]:
        """将贡献记录转换为字典格式。

        Returns:
            包含日期和计数的字典。
        """
        return {"date": self.date, "count": self.count}

class Plan(db.Model):
    """用于存储近期计划/待办事项的模型。

    Attributes:
        id: 自增主键。
        content: 计划的具体内容。
        status: 计划状态，可选值为 'todo' (待办), 'doing' (进行中), 'done' (已完成)。
        update_date: 最后一次更新状态的日期，用于自动隐藏逻辑。
        sort_order: 排序权重，数值越小越靠前。
    """

    def __init__(self, content: str, status: str = 'todo', sort_order: int = 0):
        """初始化计划看板项。

        Args:
            content: 计划内容描述。
            status: 初始状态，默认为 'todo'。
            sort_order: 排序权重，默认为 0。
        """
        self.content = content
        self.status = status
        self.sort_order = sort_order
        self.update_date = datetime.now().strftime("%Y-%m-%d")

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    content: Mapped[str] = mapped_column(String(200), nullable=False)
    status: Mapped[str] = mapped_column(String(20), default='todo')
    update_date: Mapped[str] = mapped_column(String(20), nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    def to_dict(self) -> Dict[str, Any]:
        """将计划项转换为字典格式。

        Returns:
            包含计划详情的字典。
        """
        return {
            "id": self.id,
            "content": self.content,
            "status": self.status,
            "update_date": self.update_date,
            "sort_order": self.sort_order
        }

class Announcement(db.Model):
    """站点公告栏模型，用于展示站点公告和通知。

    Attributes:
        id: 自增主键。
        content: 公告内容（支持 HTML/Markdown）。
        type: 公告类型，可选值: 'info' | 'warning' | 'success' | 'error'。
        is_active: 是否激活显示。
        sort_order: 排序权重，数值越小越靠前。
        created_at: 创建时间。
        updated_at: 最后更新时间。
    """

    def __init__(self, content: str, type: str = 'info', is_active: bool = True, sort_order: int = 0):
        self.content = content
        self.type = type
        self.is_active = is_active
        self.sort_order = sort_order
        self.created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.updated_at = self.created_at

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    content: Mapped[str] = mapped_column(String(500), nullable=False)
    type: Mapped[str] = mapped_column(String(20), default='info')
    is_active: Mapped[bool] = mapped_column(default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[str] = mapped_column(String(20), nullable=False)
    updated_at: Mapped[str] = mapped_column(String(20), nullable=False)

    def to_dict(self) -> Dict[str, Any]:
        """将公告项转换为字典格式。

        Returns:
            包含公告详情的字典。
        """
        return {
            "id": self.id,
            "content": self.content,
            "type": self.type,
            "is_active": self.is_active,
            "sort_order": self.sort_order,
            "created_at": self.created_at,
            "updated_at": self.updated_at
        }

class Moment(db.Model):
    """说说/碎碎念模型，用于展示短动态。

    Attributes:
        id: 自增主键。
        content: 动态内容（纯文本或 Markdown）。
        images: 图片 URL 列表（JSON 数组）。
        tags: 标签列表（JSON 数组）。
        is_pinned: 是否置顶。
        created_at: 创建时间。
        updated_at: 最后更新时间。
    """

    def __init__(self, content: str, images: Optional[List[str]] = None, tags: Optional[List[str]] = None, is_pinned: bool = False):
        self.content = content
        self.images = images or []
        self.tags = tags or []
        self.is_pinned = is_pinned
        self.created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.updated_at = self.created_at

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    content: Mapped[str] = mapped_column(String(1000), nullable=False)
    images: Mapped[Optional[List[str]]] = mapped_column(JSON, nullable=True)
    tags: Mapped[Optional[List[str]]] = mapped_column(JSON, nullable=True)
    is_pinned: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[str] = mapped_column(String(20), nullable=False)
    updated_at: Mapped[str] = mapped_column(String(20), nullable=False)

    def to_dict(self) -> Dict[str, Any]:
        """将说说项转换为字典格式。

        Returns:
            包含说说详情的字典。
        """
        return {
            "id": self.id,
            "content": self.content,
            "images": self.images,
            "tags": self.tags,
            "is_pinned": self.is_pinned,
            "created_at": self.created_at,
            "updated_at": self.updated_at
        }

class FriendApplication(db.Model):
    """友情链接申请模型，用于处理友链申请。

    Attributes:
        id: 自增主键。
        name: 申请站点名称。
        desc: 站点描述。
        url: 站点链接。
        avatar: 站点头像。
        email: 联系邮箱。
        message: 附加留言。
        status: 申请状态：'pending' | 'approved' | 'rejected'。
        created_at: 申请时间。
        processed_at: 处理时间。
        processed_by: 处理人（管理员ID）。
    """

    def __init__(self, name: str, url: str, desc: Optional[str] = None,
                 avatar: Optional[str] = None, email: Optional[str] = None,
                 message: Optional[str] = None):
        self.name = name
        self.url = url
        self.desc = desc
        self.avatar = avatar
        self.email = email
        self.message = message
        self.status = 'pending'
        self.created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    desc: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    url: Mapped[str] = mapped_column(String(200), nullable=False)
    avatar: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    message: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default='pending')
    created_at: Mapped[str] = mapped_column(String(20), nullable=False)
    processed_at: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    processed_by: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    def to_dict(self) -> Dict[str, Any]:
        """将申请项转换为字典格式。"""
        return {
            "id": self.id,
            "name": self.name,
            "desc": self.desc,
            "url": self.url,
            "avatar": self.avatar,
            "email": self.email,
            "message": self.message,
            "status": self.status,
            "created_at": self.created_at,
            "processed_at": self.processed_at,
            "processed_by": self.processed_by
        }

# endregion


# ==========================================
# region 📤文件上传接口
# ==========================================

@app.route("/api/upload", methods=["POST"])
@jwt_required()
def upload_file():
    """
    通用文件上传接口。
    - file: 文件对象
    - type: (可选) 上传类型，支持 'article' | 'artwork' | 'friend'
    """
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
        
    file = request.files['file']
    # 获取上传类型，默认为 'misc' (杂项)
    upload_type = request.form.get('type', 'misc')

    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    if file and allowed_file(file.filename):
        # 1. 确定存储子目录
        # 为了安全，只允许特定的子目录名
        allowed_types = {'article', 'artwork', 'friend', 'misc'}
        if upload_type not in allowed_types:
            upload_type = 'misc'
            
        # 2. 构建保存路径: static/uploads/<type>/
        save_dir = os.path.join(app.config['UPLOAD_FOLDER'], upload_type)
        
        # 确保目录存在
        if not os.path.exists(save_dir):
            os.makedirs(save_dir)

        # 3. 生成文件名
        if file.filename is not None:
            ext = file.filename.rsplit('.', 1)[1].lower()
            filename = f"{uuid.uuid4().hex}.{ext}"
        
            # 4. 保存文件
            save_path = os.path.join(save_dir, filename)
            file.save(save_path)
    
            # 5. 返回 URL
            # URL 格式: /static/uploads/<type>/<filename>
            url = f"/static/uploads/{upload_type}/{filename}"
    
            return jsonify({"message": "Upload successful", "url": url})
        else:
            return jsonify({"message": "Upload failed, filename is none."})
    
    return jsonify({"error": "File type not allowed"}), 400

# endregion


# ==========================================
# region 🚀公开 API 接口
# ==========================================

def get_index_path():
    import os
    docker_path = r'C:\app\repo\frontend\dist\index.html'
    if os.path.exists(docker_path):
        return docker_path
    basedir = os.path.dirname(os.path.abspath(__file__))
    return os.path.join(basedir, '..', 'frontend', 'dist', 'index.html')

@app.route("/")
def index():
    with open(get_index_path(), 'r', encoding='utf-8') as f:
        return f.read()

@app.errorhandler(404)
def not_found(e):
    with open(get_index_path(), 'r', encoding='utf-8') as f:
        return f.read()


@app.route("/api/articles/index")
def get_article_index() -> Response:
    """
    获取文章索引：按分类返回文章的简化信息（slug/title/date/uid）。

    返回结构示例：
    {
        "frontend": [{"id": "xxx", "title": "...", "date": "..."}, ...],
        "novels": [...]
    }
    """

    data: Dict[str, List[Dict[str, Any]]] = {}

    # 查询所有分类
    categories: List[Category] = cast(
        List[Category], db.session.execute(db.select(Category)).scalars().all()
    )

    # 对每个分类查询该分类下所有文章并转换为简化字典
    for cat in categories:
        articles: List[Article] = cast(
            List[Article],
            db.session.execute(db.select(Article).filter_by(category_id=cat.id)).scalars().all(),
        )

        data[cat.slug] = [a.to_dict_simple() for a in articles]

    return jsonify(data)


@app.route("/api/article/<category_slug>/<article_slug>")
def get_article_content(category_slug: str, article_slug: str) -> Response:
    """
    获取指定分类下的文章内容。

    - `category_slug`: 分类标识（URL 中的部分）
    - `article_slug`: 文章标识（URL 中的部分）
    """

    category = (
        db.session.execute(db.select(Category).filter_by(slug=category_slug)).scalar_one_or_none()
    )

    if not category:
        return make_response(jsonify({"error": "Category not found"}), 404)

    article = (
        db.session.execute(
            db.select(Article).filter_by(slug=article_slug, category_id=category.id)
        ).scalar_one_or_none()
    )

    if not article:
        return make_response(jsonify({"error": "Article not found"}), 404)

    return jsonify(
        {
            "id": article.slug,
            "title": article.title,
            "date": article.date,
            "content": article.content,
        }
    )


@app.route("/api/friends")
def get_friends() -> Response:
    """返回站点友链列表（friends）。"""

    friends = db.session.execute(db.select(Friend)).scalars().all()
    return jsonify({"friends": [f.to_dict() for f in friends]})

@app.route("/api/sponsors")
def get_sponsors() -> Response:
    """获取所有投喂感谢列表。

    Returns:
        Response: 包含所有投喂记录列表的 JSON 响应对象。
        
    """
    sponsors = db.session.execute(db.select(Sponsor)).scalars().all()
    return jsonify({"sponsors": [s.to_dict() for s in sponsors]})

@app.route("/api/artworks")
def get_artworks() -> Response:
    """返回插画 / 作品集。"""

    works = db.session.execute(db.select(Artwork)).scalars().all()
    return jsonify({"artworks": [w.to_dict() for w in works]})

@app.route("/api/contributions")
def get_contributions() -> Response:
    """获取所有历史贡献数据，用于前端热力图展示。

    Returns:
        包含日期统计数组的 JSON 响应。
        
    """
    contribs = db.session.execute(db.select(Contribution)).scalars().all()
    return jsonify([c.to_dict() for c in contribs])

@app.route("/api/plans")
def get_plans() -> Response:
    """获取计划看板列表，并应用“7天自动隐藏”逻辑。
    
    逻辑：返回所有 'todo' 和 'doing' 的项；
    对于 'done' 的项，仅返回更新日期在 7 天内的内容。
    按照 sort_order 升序排列。

    Returns:
        过滤后的计划列表 JSON 响应。

    """

    # 增加排序逻辑：按照 sort_order 升序获取数据
    all_plans = db.session.execute(db.select(Plan).order_by(Plan.sort_order.asc())).scalars().all()
    filtered_plans = []
    
    # 计算 7 天前的截止日期
    cutoff_date = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")

    for p in all_plans:
        if p.status != 'done' or p.update_date >= cutoff_date:
            filtered_plans.append(p.to_dict())
            
    return jsonify(filtered_plans)


@app.route("/api/announcements")
def get_announcements() -> Response:
    """获取所有激活的公告列表，按排序权重升序排列。

    Returns:
        包含公告列表的 JSON 响应。
    """
    announcements = db.session.execute(
        db.select(Announcement)
        .filter_by(is_active=True)
        .order_by(Announcement.sort_order.asc())
    ).scalars().all()

    return jsonify({"announcements": [a.to_dict() for a in announcements]})


@app.route("/api/moments")
def get_moments() -> Response:
    """获取说说/碎碎念列表，按置顶和创建时间排序。

    Query Parameters:
        page: 页码，默认为 1
        per_page: 每页数量，默认为 10

    Returns:
        包含说说列表和分页信息的 JSON 响应。
    """
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)

    # 限制每页最大数量
    per_page = min(per_page, 50)

    # 查询：先按置顶降序，再按创建时间降序
    stmt = db.select(Moment).order_by(Moment.is_pinned.desc(), Moment.created_at.desc())

    # 分页
    paginated = db.paginate(stmt, page=page, per_page=per_page)

    return jsonify({
        "moments": [m.to_dict() for m in paginated.items],
        "pagination": {
            "page": paginated.page,
            "per_page": paginated.per_page,
            "total": paginated.total,
            "pages": paginated.pages,
            "has_next": paginated.has_next,
            "has_prev": paginated.has_prev
        }
    })


@app.route("/api/friend-applications", methods=["POST"])
def submit_friend_application():
    """提交友情链接申请（公开接口）。

    Returns:
        提交成功的提示信息。
    """
    data = request.json or {}

    # 必填校验
    if not data.get("name") or not data.get("url"):
        return jsonify({"error": "站点名称和链接为必填项"}), 400

    # URL 格式简单校验
    url = data["url"]
    if not url.startswith(('http://', 'https://')):
        return jsonify({"error": "链接格式不正确，请以 http:// 或 https:// 开头"}), 400

    # 检查是否已有相同 URL 的待处理申请
    existing = FriendApplication.query.filter_by(url=url, status='pending').first()
    if existing:
        return jsonify({"error": "该链接已有待处理的申请，请耐心等待"}), 400

    # 检查是否已是友链
    existing_friend = Friend.query.filter_by(url=url).first()
    if existing_friend:
        return jsonify({"error": "该链接已是您的友链啦~"}), 400

    new_application = FriendApplication(
        name=data["name"].strip(),
        url=url,
        desc=data.get("desc", "").strip(),
        avatar=data.get("avatar", "").strip(),
        email=data.get("email", "").strip(),
        message=data.get("message", "").strip()
    )

    db.session.add(new_application)
    db.session.commit()

    return jsonify({
        "message": "申请提交成功！管理员审核通过后会显示在友链列表中~",
        "application": new_application.to_dict()
    })

# endregion


# ==========================================
# region � RSS 订阅接口
# ==========================================

@app.route("/rss.xml")
def rss_feed():
    """生成 RSS 订阅源。

    Returns:
        RSS 2.0 格式的 XML 响应。
    """
    import PyRSS2Gen
    from urllib.parse import urljoin

    # 获取站点基础 URL
    base_url = request.url_root.rstrip('/')

    # 获取所有文章
    articles = db.session.execute(
        db.select(Article).order_by(Article.date.desc()).limit(20)
    ).scalars().all()

    # 获取分类信息
    categories = {c.id: c for c in db.session.execute(db.select(Category)).scalars().all()}

    # 构建 RSS items
    rss_items = []
    for article in articles:
        category = categories.get(article.category_id)
        category_slug = category.slug if category else 'article'

        link = urljoin(base_url, f"/#/articles/{category_slug}/{article.slug}")

        # 截取内容前200字作为描述
        description = article.content[:200] + '...' if article.content and len(article.content) > 200 else (article.content or '')

        item = PyRSS2Gen.RSSItem(
            title=article.title,
            link=link,
            description=description,
            guid=PyRSS2Gen.Guid(link),
            pubDate=datetime.strptime(article.date, "%Y-%m-%d")
        )
        rss_items.append(item)

    # 构建 RSS feed
    rss = PyRSS2Gen.RSS2(
        title="Blog0fWindChan",
        link=base_url,
        description="个人博客 - 记录技术与生活",
        lastBuildDate=datetime.now(),
        items=rss_items
    )

    # 生成 XML
    from io import StringIO
    output = StringIO()
    rss.write_xml(output)

    return Response(
        output.getvalue(),
        mimetype='application/rss+xml; charset=utf-8'
    )


@app.route("/api/rss/info")
def rss_info():
    """获取 RSS 订阅信息。

    Returns:
        RSS 订阅链接等信息。
    """
    base_url = request.url_root.rstrip('/')
    return jsonify({
        "rss_url": f"{base_url}/rss.xml",
        "title": "Blog0fWindChan",
        "description": "个人博客 - 记录技术与生活"
    })

# endregion


# ==========================================
# region �🔐认证与管理接口
# ==========================================

@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    """
    管理员登录接口：验证用户名与密码，成功则返回 `access_token` 和 `refresh_token`。
    - 请求体 JSON 需包含 `username` 和 `password`。
    """

    data = request.json or {}
    username = data.get("username")
    password = data.get("password")

    user = User.query.filter_by(username=username).first()

    if user and user.check_password(password):
        # 注意：flask-jwt-extended 的 identity 建议使用字符串，所以这里使用 str(user.id)，不然报错422咧awa
        access_token = create_access_token(identity=str(user.id))
        refresh_token = create_refresh_token(identity=str(user.id))

        return jsonify(access_token=access_token, refresh_token=refresh_token)

    return jsonify({"msg": "错误的用户名或密码"}), 401


@app.route("/api/admin/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():
    """
    使用 refresh_token 刷新并返回新的 access_token。
    该接口受 `@jwt_required(refresh=True)` 保护，客户端需在 Authorization 标头中提供 refresh token。
    """

    from flask_jwt_extended import get_jwt_identity

    current_user_id = get_jwt_identity()
    new_access_token = create_access_token(identity=current_user_id)

    return jsonify(access_token=new_access_token)

# endregion


# ==========================================
# region 🛠️命令行工具
# ==========================================

@app.cli.command("create-admin")
def create_admin():
    """命令行工具：创建管理员账户。"""
    
    # --- 注意这里啦！ ---
    # 在执行任何数据库操作之前，先确保所有表都已创建。
    # 这让 create-admin 命令变得自给自足，不再依赖于是否先运行了 python app.py
    print("确保数据库表已创建...")
    db.create_all()
    print("完成。")

    from getpass import getpass
    import sys
    username = input("请输入管理员用户名 (例如 admin): ")
    password = getpass("请输入密码: ") 
    password2 = getpass("请再次输入密码: ")
    if password != password2:
        print("两次密码不一致！")
        sys.exit(1)
    user = User.query.filter_by(username=username).first()
    if user:
        print(f"用户 '{username}' 已存在。")
        sys.exit(1)
    new_user = User(username=username)
    new_user.set_password(password)
    db.session.add(new_user)
    db.session.commit()
    print(f"管理员 '{username}' 创建成功！")

# endregion


# ==========================================
# region ✒️文章管理接口
# ==========================================

@app.route("/api/articles", methods=["POST"])
@jwt_required()
def save_article():
    """
    新增或更新文章（需要 access_token）。

    请求体 JSON 字段（常见）：
    - isNew: 是否为新建文章（True/False）
    - slug, title, category: 必填字段
    - date, content: 可选
    """

    data = request.json or {}
    is_new = data.get("isNew", False)

    # 初始化默认分类数据
    init_default_data()

    # 必填校验
    if not data.get("title") or not data.get("slug") or not data.get("category"):
        return jsonify({"error": "Missing required fields"}), 400

    try:
        # 根据前端传入的 category slug 查询分类
        category = Category.query.filter_by(slug=data["category"]).first()
        if not category:
            return jsonify({"error": "Invalid category"}), 400

        if is_new:
            # 新增文章，先检查 slug 是否重复
            if Article.query.filter_by(slug=data["slug"]).first():
                return jsonify({"error": "Slug already exists"}), 400

            article = Article(
                slug=data["slug"],
                title=data["title"],
                date=data.get("date", datetime.now().strftime("%Y-%m-%d")),
                content=data.get("content", ""),
                category_id=category.id,
                uid=str(uuid.uuid4())[:8],
            )

            db.session.add(article)

        else:
            # 更新已有文章
            article = Article.query.filter_by(slug=data["slug"]).first()
            if not article:
                return jsonify({"error": "Article not found"}), 404

            article.title = data["title"]
            article.date = data.get("date", article.date)
            article.content = data.get("content", "")
            article.category_id = category.id

        # --- 更新每日贡献热力图 ---
        today_str = datetime.now().strftime("%Y-%m-%d")
        # 尝试获取今天的贡献记录
        contrib = Contribution.query.filter_by(date=today_str).first()

        if contrib:
            contrib.count += 1  # 已经肝过了，计数累加 awa
        else:
            new_contrib = Contribution(date=today_str, count=1)  # 今天的第一份努力！
            db.session.add(new_contrib)
        # ---------------------------------------

        db.session.commit() # 统一提交文章修改和贡献计数

        return jsonify({"message": "Article saved successfully", "id": article.slug})

    except Exception as e:
        # 出错时回滚事务并返回 500
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@app.route("/api/articles/<slug>", methods=["DELETE"])
@jwt_required()
def delete_article(slug: str):
    """删除文章（需要 access_token）。"""

    article = Article.query.filter_by(slug=slug).first()
    if article:
        db.session.delete(article)
        db.session.commit()
        return jsonify({"message": "Deleted"})

    return jsonify({"error": "Not found"}), 404


@app.route("/api/admin/assets", methods=["GET"])
@jwt_required()
def get_article_assets():
    """
    获取文章专用素材库图片列表。
    扫描 static/uploads/article 目录下的所有图片，按修改时间倒序排列。
    """
    # 目标目录
    assets_dir = os.path.join(app.config['UPLOAD_FOLDER'], 'article')
    
    # 如果目录不存在，返回空列表
    if not os.path.exists(assets_dir):
        return jsonify({"assets": []})
        
    assets = []
    
    # 遍历目录
    with os.scandir(assets_dir) as entries:
        for entry in entries:
            if entry.is_file() and allowed_file(entry.name):
                # 获取文件修改时间戳
                mtime = entry.stat().st_mtime
                # 构造 URL
                url = f"/static/uploads/article/{entry.name}"
                
                assets.append({
                    "name": entry.name,
                    "url": url,
                    "mtime": mtime,
                    # 格式化时间方便前端展示 (可选)
                    "date": datetime.fromtimestamp(mtime).strftime('%Y-%m-%d %H:%M')
                })
    
    # 按时间倒序排序 (最新的在前面)
    assets.sort(key=lambda x: x['mtime'], reverse=True)
    
    return jsonify({"assets": assets})


@app.route("/api/admin/assets", methods=["DELETE"])
@jwt_required()
def delete_article_asset():
    """
    删除文章素材库中的图片。
    参数: filename (URL query param)
    """
    filename = request.args.get('filename')
    if not filename:
        return jsonify({"error": "Filename required"}), 400
    
    # 安全检查：只取文件名部分，防止目录遍历攻击 (../../)
    safe_filename = os.path.basename(filename)
    
    # 目标路径
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], 'article', safe_filename)
    
    if os.path.exists(file_path):
        try:
            os.remove(file_path)
            return jsonify({"message": "File deleted"})
        except Exception as e:
            return jsonify({"error": str(e)}), 500
    
    return jsonify({"error": "File not found"}), 404

# endregion


# ==========================================
# region 🤝友链管理接口
# ==========================================

@app.route("/api/friends", methods=["POST"])
@jwt_required()
def add_friend():
    """添加友链（需要 access_token）。"""
    data = request.json or {}
    if not data.get("name") or not data.get("url"):
        return jsonify({"error": "Name and URL are required"}), 400
    
    new_friend = Friend(
        name=data["name"],
        desc=data.get("desc", ""),
        url=data["url"],
        avatar=data.get("avatar", ""),
        tags=data.get("tags", []) # 前端传数组过来
    )
    db.session.add(new_friend)
    db.session.commit()
    return jsonify({"message": "Friend added", "friend": new_friend.to_dict()})


@app.route("/api/friends/<int:id>", methods=["PUT"])
@jwt_required()
def update_friend(id):
    """更新友链（需要 access_token）。"""
    data = request.json or {}
    friend = db.session.get(Friend, id)
    if not friend:
        return jsonify({"error": "Friend not found"}), 404
    
    friend.name = data.get("name", friend.name)
    friend.desc = data.get("desc", friend.desc)
    friend.url = data.get("url", friend.url)
    friend.avatar = data.get("avatar", friend.avatar)
    friend.tags = data.get("tags", friend.tags)
    
    db.session.commit()
    return jsonify({"message": "Friend updated", "friend": friend.to_dict()})


@app.route("/api/friends/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_friend(id):
    """删除友链（需要 access_token）。"""
    friend = db.session.get(Friend, id)
    if not friend:
        return jsonify({"error": "Friend not found"}), 404
    
    db.session.delete(friend)
    db.session.commit()
    return jsonify({"message": "Friend deleted"})

# endregion


# ==========================================
# region 🎨画廊管理接口
# ==========================================

@app.route("/api/artworks", methods=["POST"])
@jwt_required()
def add_artwork():
    """添加插画 / 作品（需要 access_token）。"""
    data = request.json or {}
    # 假设目前图片是填 URL 的形式
    if not data.get("thumbnail") or not data.get("fullsize"):
        return jsonify({"error": "Images are required"}), 400
        
    new_work = Artwork(
        title=data.get("title", "Untitled"),
        thumbnail=data["thumbnail"],
        fullsize=data["fullsize"],
        description=data.get("description", ""),
        date=data.get("date", datetime.now().strftime("%Y-%m-%d"))
    )
    db.session.add(new_work)
    db.session.commit()
    return jsonify({"message": "Artwork added", "artwork": new_work.to_dict()})


@app.route("/api/artworks/<int:id>", methods=["PUT"])
@jwt_required()
def update_artwork(id):
    """更新插画 / 作品（需要 access_token）。"""
    data = request.json or {}
    work = db.session.get(Artwork, id)
    if not work:
        return jsonify({"error": "Artwork not found"}), 404
        
    work.title = data.get("title", work.title)
    work.thumbnail = data.get("thumbnail", work.thumbnail)
    work.fullsize = data.get("fullsize", work.fullsize)
    work.description = data.get("description", work.description)
    work.date = data.get("date", work.date)
    
    db.session.commit()
    return jsonify({"message": "Artwork updated", "artwork": work.to_dict()})


@app.route("/api/artworks/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_artwork(id):
    """删除插画 / 作品（需要 access_token）。"""
    work = db.session.get(Artwork, id)
    if not work:
        return jsonify({"error": "Artwork not found"}), 404
        
    db.session.delete(work)
    db.session.commit()
    return jsonify({"message": "Artwork deleted"})

# endregion

# ==========================================
# region 📋 计划看板管理接口
# ==========================================

@app.route("/api/admin/plans", methods=["POST"])
@jwt_required()
def add_plan():
    """新增一条计划事项（需要 access_token）。

    Returns:
        成功创建的计划项字典。

    """
    data = request.json or {}
    if not data.get("content"):
        return jsonify({"error": "Content is required"}), 400
    
    # 获取前端创建时传来的状态，如果未提供则默认为 'todo'
    status = data.get("status", "todo")
    
    # 自动计算新计划的排序（排在最末尾）
    max_order = db.session.query(db.func.max(Plan.sort_order)).scalar() or 0
    
    new_plan = Plan(content=data["content"], status=status, sort_order=max_order + 1)
    db.session.add(new_plan)
    db.session.commit()
    return jsonify(new_plan.to_dict())

@app.route("/api/admin/plans/<int:id>", methods=["PUT"])
@jwt_required()
def update_plan(id: int):
    """更新计划内容或状态（需要 access_token）。

    Args:
        id: 计划项的数据库 ID。

    Returns:
        更新后的计划项字典。

    """
    data = request.json or {}
    plan = db.session.get(Plan, id)
    if not plan:
        return jsonify({"error": "Plan not found"}), 404
    
    # 如果状态发生了改变，同步更新 update_date
    if "status" in data and data["status"] != plan.status:
        plan.status = data["status"]
        plan.update_date = datetime.now().strftime("%Y-%m-%d")
        
    plan.content = data.get("content", plan.content)
    
    db.session.commit()
    return jsonify(plan.to_dict())

@app.route("/api/admin/plans/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_plan(id: int):
    """删除指定的计划项（需要 access_token）。

    Args:
        id: 计划项的数据库 ID。

    Returns:
        操作成功的提示信息。

    """
    plan = db.session.get(Plan, id)
    if not plan:
        return jsonify({"error": "Plan not found"}), 404
    
    db.session.delete(plan)
    db.session.commit()
    return jsonify({"message": "Plan deleted"})

@app.route("/api/admin/plans/reorder", methods=["PUT"])
@jwt_required()
def reorder_plans() -> Response:
    """批量更新计划项的排序（需要 access_token）。

    期望接收 JSON 格式的列表，包含字典，如 [{"id": 1, "sort_order": 0}, ...]

    Returns:
        操作成功的提示信息响应。

    """
    data = request.json or []
    for item in data:
        plan_id = item.get("id")
        sort_order = item.get("sort_order")
        if plan_id is not None and sort_order is not None:
            plan = db.session.get(Plan, plan_id)
            if plan:
                plan.sort_order = sort_order
                
    db.session.commit()
    return jsonify({"message": "Reorder successful"})

# endregion


# ==========================================
# region 💖投喂感谢管理接口
# ==========================================
@app.route("/api/sponsors", methods=["POST"])
@jwt_required()
def add_sponsor():
    """添加一条投喂感谢记录。

    Returns:
        成功创建的投喂记录字典。

    """
    data = request.json or {}
    if not data.get("name"):
        return jsonify({"message": "Name is Required"}), 400
    
    new_responsors = Sponsor(
        name=data["name"],
        avatar=data.get("avatar"),
        url=data.get("url"),
        message=data.get("message"),
        date=data.get("date")
    )

    db.session.add(new_responsors)
    db.session.commit()
    return jsonify({"message": "Sponsor added", "sponsor": new_responsors.to_dict()})

@app.route("/api/sponsors/<int:id>", methods=["PUT"])
@jwt_required()
def update_sponsor(id: int):
    """更新指定的投喂感谢记录。

    Args:
        id: 投喂记录的数据库 ID。

    Returns:
        更新后的投喂记录字典。

    """
    data = request.json or {}
    sponsor = db.session.get(Sponsor, id)
    if not sponsor:
        return jsonify({"message": "Sponsor not found"}), 404
    sponsor.name = data.get("name", sponsor.name)
    sponsor.avatar = data.get("avatar", sponsor.avatar)
    sponsor.url = data.get("url", sponsor.url)
    sponsor.message = data.get("message", sponsor.message)
    sponsor.date = data.get("date", sponsor.date)

    db.session.commit()
    return jsonify({"message": "Sponsor updated", "sponsor": sponsor.to_dict()})

@app.route("/api/sponsors/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_sponsor(id: int):
    """删除指定的投喂感谢记录。

    Args:
        id: 投喂记录的数据库 ID。

    Returns:
        操作成功的提示信息。

    """
    sponsor = db.session.get(Sponsor, id)
    if not sponsor:
        return jsonify({"message": "Sponsor not found"}), 404
    
    db.session.delete(sponsor)
    db.session.commit()
    return jsonify({"message": "Sponsor deleted"})

# endregion


# ==========================================
# region 📢公告栏管理接口
# ==========================================

@app.route("/api/admin/announcements", methods=["POST"])
@jwt_required()
def add_announcement():
    """新增一条公告（需要 access_token）。

    Returns:
        成功创建的公告项字典。
    """
    data = request.json or {}
    if not data.get("content"):
        return jsonify({"error": "Content is required"}), 400

    # 验证公告类型
    valid_types = {'info', 'warning', 'success', 'error'}
    ann_type = data.get("type", "info")
    if ann_type not in valid_types:
        ann_type = "info"

    # 自动计算新公告的排序（排在最末尾）
    max_order = db.session.query(db.func.max(Announcement.sort_order)).scalar() or 0

    new_announcement = Announcement(
        content=data["content"],
        type=ann_type,
        is_active=data.get("is_active", True),
        sort_order=max_order + 1
    )
    db.session.add(new_announcement)
    db.session.commit()
    return jsonify(new_announcement.to_dict())


@app.route("/api/admin/announcements/<int:id>", methods=["PUT"])
@jwt_required()
def update_announcement(id: int):
    """更新公告内容或状态（需要 access_token）。

    Args:
        id: 公告项的数据库 ID。

    Returns:
        更新后的公告项字典。
    """
    data = request.json or {}
    announcement = db.session.get(Announcement, id)
    if not announcement:
        return jsonify({"error": "Announcement not found"}), 404

    # 验证公告类型
    valid_types = {'info', 'warning', 'success', 'error'}
    if "type" in data and data["type"] in valid_types:
        announcement.type = data["type"]

    if "content" in data:
        announcement.content = data["content"]
    if "is_active" in data:
        announcement.is_active = data["is_active"]

    announcement.updated_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    db.session.commit()
    return jsonify(announcement.to_dict())


@app.route("/api/admin/announcements/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_announcement(id: int):
    """删除指定的公告项（需要 access_token）。

    Args:
        id: 公告项的数据库 ID。

    Returns:
        操作成功的提示信息。
    """
    announcement = db.session.get(Announcement, id)
    if not announcement:
        return jsonify({"error": "Announcement not found"}), 404

    db.session.delete(announcement)
    db.session.commit()
    return jsonify({"message": "Announcement deleted"})


@app.route("/api/admin/announcements/reorder", methods=["PUT"])
@jwt_required()
def reorder_announcements() -> Response:
    """批量更新公告项的排序（需要 access_token）。

    期望接收 JSON 格式的列表，包含字典，如 [{"id": 1, "sort_order": 0}, ...]

    Returns:
        操作成功的提示信息响应。
    """
    data = request.json or []
    for item in data:
        ann_id = item.get("id")
        sort_order = item.get("sort_order")
        if ann_id is not None and sort_order is not None:
            announcement = db.session.get(Announcement, ann_id)
            if announcement:
                announcement.sort_order = sort_order

    db.session.commit()
    return jsonify({"message": "Reorder successful"})

# endregion


# ==========================================
# region 💬说说/碎碎念管理接口
# ==========================================

@app.route("/api/admin/moments", methods=["POST"])
@jwt_required()
def add_moment():
    """新增一条说说（需要 access_token）。

    Returns:
        成功创建的说说项字典。
    """
    data = request.json or {}
    if not data.get("content"):
        return jsonify({"error": "Content is required"}), 400

    # 验证内容长度
    content = data["content"].strip()
    if len(content) > 1000:
        return jsonify({"error": "Content too long (max 1000 characters)"}), 400

    new_moment = Moment(
        content=content,
        images=data.get("images", []),
        tags=data.get("tags", []),
        is_pinned=data.get("is_pinned", False)
    )
    db.session.add(new_moment)
    db.session.commit()
    return jsonify(new_moment.to_dict())


@app.route("/api/admin/moments/<int:id>", methods=["PUT"])
@jwt_required()
def update_moment(id: int):
    """更新说说内容或状态（需要 access_token）。

    Args:
        id: 说说项的数据库 ID。

    Returns:
        更新后的说说项字典。
    """
    data = request.json or {}
    moment = db.session.get(Moment, id)
    if not moment:
        return jsonify({"error": "Moment not found"}), 404

    if "content" in data:
        content = data["content"].strip()
        if len(content) > 1000:
            return jsonify({"error": "Content too long (max 1000 characters)"}), 400
        moment.content = content

    if "images" in data:
        moment.images = data["images"]
    if "tags" in data:
        moment.tags = data["tags"]
    if "is_pinned" in data:
        moment.is_pinned = data["is_pinned"]

    moment.updated_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    db.session.commit()
    return jsonify(moment.to_dict())


@app.route("/api/admin/moments/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_moment(id: int):
    """删除指定的说说项（需要 access_token）。

    Args:
        id: 说说项的数据库 ID。

    Returns:
        操作成功的提示信息。
    """
    moment = db.session.get(Moment, id)
    if not moment:
        return jsonify({"error": "Moment not found"}), 404

    db.session.delete(moment)
    db.session.commit()
    return jsonify({"message": "Moment deleted"})


@app.route("/api/admin/moments/<int:id>/pin", methods=["PUT"])
@jwt_required()
def toggle_pin_moment(id: int):
    """切换说说的置顶状态（需要 access_token）。

    Args:
        id: 说说项的数据库 ID。

    Returns:
        更新后的说说项字典。
    """
    moment = db.session.get(Moment, id)
    if not moment:
        return jsonify({"error": "Moment not found"}), 404

    moment.is_pinned = not moment.is_pinned
    moment.updated_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    db.session.commit()
    return jsonify(moment.to_dict())

# endregion


# ==========================================
# region 🔗友链申请管理接口
# ==========================================

@app.route("/api/admin/friend-applications", methods=["GET"])
@jwt_required()
def get_friend_applications():
    """获取友链申请列表（需要管理员权限）。

    Query Parameters:
        status: 筛选状态 'pending' | 'approved' | 'rejected' | 'all'，默认为 'pending'

    Returns:
        申请列表。
    """
    status = request.args.get('status', 'pending')

    if status == 'all':
        applications = FriendApplication.query.order_by(FriendApplication.created_at.desc()).all()
    else:
        applications = FriendApplication.query.filter_by(status=status).order_by(FriendApplication.created_at.desc()).all()

    return jsonify({"applications": [a.to_dict() for a in applications]})


@app.route("/api/admin/friend-applications/<int:id>/approve", methods=["POST"])
@jwt_required()
def approve_friend_application(id: int):
    """通过友链申请（需要管理员权限）。

    Args:
        id: 申请ID。

    Returns:
        操作成功的提示信息。
    """
    from flask_jwt_extended import get_jwt_identity

    application = db.session.get(FriendApplication, id)
    if not application:
        return jsonify({"error": "Application not found"}), 404

    if application.status != 'pending':
        return jsonify({"error": "该申请已被处理"}), 400

    # 创建友链
    new_friend = Friend(
        name=application.name,
        desc=application.desc,
        url=application.url,
        avatar=application.avatar,
        tags=[]
    )
    db.session.add(new_friend)

    # 更新申请状态
    application.status = 'approved'
    application.processed_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    application.processed_by = get_jwt_identity()

    db.session.commit()

    return jsonify({
        "message": "已通过申请，友链已添加",
        "friend": new_friend.to_dict()
    })


@app.route("/api/admin/friend-applications/<int:id>/reject", methods=["POST"])
@jwt_required()
def reject_friend_application(id: int):
    """拒绝友链申请（需要管理员权限）。

    Args:
        id: 申请ID。

    Returns:
        操作成功的提示信息。
    """
    from flask_jwt_extended import get_jwt_identity

    application = db.session.get(FriendApplication, id)
    if not application:
        return jsonify({"error": "Application not found"}), 404

    if application.status != 'pending':
        return jsonify({"error": "该申请已被处理"}), 400

    application.status = 'rejected'
    application.processed_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    application.processed_by = get_jwt_identity()

    db.session.commit()

    return jsonify({"message": "已拒绝该申请"})


@app.route("/api/admin/friend-applications/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_friend_application(id: int):
    """删除友链申请（需要管理员权限）。

    Args:
        id: 申请ID。

    Returns:
        操作成功的提示信息。
    """
    application = db.session.get(FriendApplication, id)
    if not application:
        return jsonify({"error": "Application not found"}), 404

    db.session.delete(application)
    db.session.commit()

    return jsonify({"message": "申请已删除"})

# endregion


# ==========================================
# region 🏁 启动逻辑与数据初始化
# ==========================================

def init_default_data():
    """初始化默认数据：确保分类存在"""
    # 这里定义博客需要的默认文章分类
    default_categories = [
        ("frontend", "技术手记"),
        ("topics", "奇怪杂谈"),
        ("novels", "幻想物语")
    ]
    
    for slug, name in default_categories:
        # 检查分类是否已存在
        cat = Category.query.filter_by(slug=slug).first()
        if not cat:
            print(f"🛠️ 正在初始化缺失的分类: {name} ({slug})...")
            new_cat = Category(slug=slug, name=name)
            db.session.add(new_cat)
    
    db.session.commit()

if __name__ == "__main__":
    with app.app_context():
        # 1. 创建表结构
        db.create_all()
        # 2. 初始化默认分类数据
        init_default_data()
        
    app.run(host='0.0.0.0', debug=True, port=5000)
