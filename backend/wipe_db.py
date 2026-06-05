import asyncio
import asyncpg
import os
from dotenv import load_dotenv

# Загружаем настройки из .env
load_dotenv()

async def wipe():
    # Берем ссылку на БД и убираем "+asyncpg", так как библиотека asyncpg понимает только "postgresql://"
    db_url = os.environ.get("DATABASE_URL").replace("+asyncpg", "")
    print(f"Подключаемся к: {db_url}")
    
    try:
        conn = await asyncpg.connect(db_url)
        print("Подключение успешно! Удаляем старые данные...")
        
        # Сносим схему и создаем заново
        await conn.execute("DROP SCHEMA public CASCADE;")
        await conn.execute("CREATE SCHEMA public;")
        
        print("УСПЕХ: База данных studyos абсолютно чиста!")
        await conn.close()
    except Exception as e:
        print(f"Ошибка: {e}")

if __name__ == "__main__":
    asyncio.run(wipe())