from app import create_app, db
import time

app = create_app()

if __name__ == '__main__':
    with app.app_context():
        for i in range(10):
            try:
                db.create_all()
                print("Database connected and tables created!")
                break
            except Exception as e:
                print(f"Waiting for database... ({i+1}/10): {e}")
                time.sleep(3)
    app.run(debug=True, host='0.0.0.0', port=5000)