from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import JWTManager

db = SQLAlchemy()
jwt = JWTManager()

def create_app():
    app = Flask(__name__)
    app.config['SECRET_KEY'] = 'my-secret-key-2024'
    app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://user:password@db:5432/taskmanager'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = 'my-jwt-secret-2024'
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = 86400  # 24 часа
    
    CORS(app)
    db.init_app(app)
    jwt.init_app(app)
    

    from . import models
    
    from .routes.auth import auth_bp
    from .routes.tasks import tasks_bp
    from .routes.users import users_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(tasks_bp, url_prefix='/api/tasks')
    app.register_blueprint(users_bp, url_prefix='/api/users')
    
    return app