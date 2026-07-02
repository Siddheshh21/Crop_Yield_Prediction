from sqlalchemy import create_engine, Column, Integer, Float, String, DateTime, ForeignKey, JSON, Boolean, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship, sessionmaker
import datetime
import os
import json

# Create database engine
db_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
db_path = os.path.join(db_dir, 'crop_yield_prediction.db')
DATABASE_URL = os.environ.get('DATABASE_URL', f'sqlite:///{db_path}')
engine = create_engine(DATABASE_URL)
Session = sessionmaker(bind=engine)

Base = declarative_base()

class User(Base):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(128), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    is_active = Column(Boolean, default=True)
    preferred_language = Column(String(10), default='en')
    
    # Relationships
    farms = relationship("Farm", back_populates="user")
    predictions = relationship("YieldPrediction", back_populates="user")
    
    def __repr__(self):
        return f"<User(username='{self.username}', email='{self.email}')>"

class Farm(Base):
    __tablename__ = 'farms'
    
    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    location = Column(String(200))
    area = Column(Float)  # in hectares
    user_id = Column(Integer, ForeignKey('users.id'))
    soil_type = Column(String(50))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # GeoJSON for farm boundaries
    boundaries = Column(JSON)
    
    # Relationships
    user = relationship("User", back_populates="farms")
    fields = relationship("Field", back_populates="farm")
    
    def __repr__(self):
        return f"<Farm(name='{self.name}', area={self.area})>"

class Field(Base):
    __tablename__ = 'fields'
    
    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    farm_id = Column(Integer, ForeignKey('farms.id'))
    area = Column(Float)  # in hectares
    soil_type = Column(String(50))
    soil_ph = Column(Float)
    nitrogen = Column(Float)  # kg/ha
    phosphorus = Column(Float)  # kg/ha
    potassium = Column(Float)  # kg/ha
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # GeoJSON for field boundaries
    boundaries = Column(JSON)
    
    # Relationships
    farm = relationship("Farm", back_populates="fields")
    crops = relationship("Crop", back_populates="field")
    soil_tests = relationship("SoilTest", back_populates="field")
    
    def __repr__(self):
        return f"<Field(name='{self.name}', area={self.area})>"

class Crop(Base):
    __tablename__ = 'crops'
    
    id = Column(Integer, primary_key=True)
    field_id = Column(Integer, ForeignKey('fields.id'))
    crop_type = Column(String(50), nullable=False)
    variety = Column(String(100))
    planting_date = Column(DateTime)
    harvest_date = Column(DateTime)
    seed_rate = Column(Float)  # kg/ha
    actual_yield = Column(Float)  # quintals/ha
    season = Column(String(20))
    year = Column(Integer)
    
    # Relationships
    field = relationship("Field", back_populates="crops")
    predictions = relationship("YieldPrediction", back_populates="crop")
    fertilizer_applications = relationship("FertilizerApplication", back_populates="crop")
    irrigation_events = relationship("IrrigationEvent", back_populates="crop")
    pesticide_applications = relationship("PesticideApplication", back_populates="crop")
    
    def __repr__(self):
        return f"<Crop(type='{self.crop_type}', year={self.year})>"

class SoilTest(Base):
    __tablename__ = 'soil_tests'
    
    id = Column(Integer, primary_key=True)
    field_id = Column(Integer, ForeignKey('fields.id'))
    test_date = Column(DateTime, default=datetime.datetime.utcnow)
    ph = Column(Float)
    nitrogen = Column(Float)  # kg/ha
    phosphorus = Column(Float)  # kg/ha
    potassium = Column(Float)  # kg/ha
    organic_matter = Column(Float)  # percentage
    texture = Column(String(50))
    
    # Relationships
    field = relationship("Field", back_populates="soil_tests")
    
    def __repr__(self):
        return f"<SoilTest(field_id={self.field_id}, date='{self.test_date}')>"

class WeatherData(Base):
    __tablename__ = 'weather_data'
    
    id = Column(Integer, primary_key=True)
    date = Column(DateTime, nullable=False)
    location = Column(String(200), nullable=False)
    temperature_min = Column(Float)  # °C
    temperature_max = Column(Float)  # °C
    temperature_avg = Column(Float)  # °C
    rainfall = Column(Float)  # mm
    humidity = Column(Float)  # percentage
    wind_speed = Column(Float)  # km/h
    solar_radiation = Column(Float)  # W/m²
    
    def __repr__(self):
        return f"<WeatherData(location='{self.location}', date='{self.date}')>"

class SatelliteData(Base):
    __tablename__ = 'satellite_data'
    
    id = Column(Integer, primary_key=True)
    field_id = Column(Integer, ForeignKey('fields.id'))
    date = Column(DateTime, nullable=False)
    ndvi = Column(Float)  # Normalized Difference Vegetation Index
    evi = Column(Float)  # Enhanced Vegetation Index
    lai = Column(Float)  # Leaf Area Index
    image_url = Column(String(255))
    source = Column(String(50))  # e.g., 'sentinel', 'landsat'
    
    def __repr__(self):
        return f"<SatelliteData(field_id={self.field_id}, date='{self.date}')>"

class YieldPrediction(Base):
    __tablename__ = 'yield_predictions'
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    crop_id = Column(Integer, ForeignKey('crops.id'))
    prediction_date = Column(DateTime, default=datetime.datetime.utcnow)
    predicted_yield = Column(Float)  # quintals/ha
    confidence_score = Column(Float)  # percentage
    input_parameters = Column(JSON)  # Store all input parameters used for prediction
    feature_importance = Column(JSON)  # SHAP values or other feature importance metrics
    
    # Relationships
    user = relationship("User", back_populates="predictions")
    crop = relationship("Crop", back_populates="predictions")
    recommendations = relationship("Recommendation", back_populates="prediction")
    
    def __repr__(self):
        return f"<YieldPrediction(crop_id={self.crop_id}, predicted_yield={self.predicted_yield})>"

class Recommendation(Base):
    __tablename__ = 'recommendations'
    
    id = Column(Integer, primary_key=True)
    prediction_id = Column(Integer, ForeignKey('yield_predictions.id'))
    category = Column(String(50))  # e.g., 'fertilizer', 'irrigation', 'pesticide', 'seed_rate'
    recommendation_text = Column(Text)
    recommendation_data = Column(JSON)  # Structured data for the recommendation
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    prediction = relationship("YieldPrediction", back_populates="recommendations")
    
    def __repr__(self):
        return f"<Recommendation(category='{self.category}', prediction_id={self.prediction_id})>"

class FertilizerApplication(Base):
    __tablename__ = 'fertilizer_applications'
    
    id = Column(Integer, primary_key=True)
    crop_id = Column(Integer, ForeignKey('crops.id'))
    application_date = Column(DateTime)
    fertilizer_type = Column(String(100))
    amount = Column(Float)  # kg/ha
    nitrogen_content = Column(Float)  # percentage
    phosphorus_content = Column(Float)  # percentage
    potassium_content = Column(Float)  # percentage
    application_method = Column(String(100))
    
    # Relationships
    crop = relationship("Crop", back_populates="fertilizer_applications")
    
    def __repr__(self):
        return f"<FertilizerApplication(crop_id={self.crop_id}, date='{self.application_date}')>"

class IrrigationEvent(Base):
    __tablename__ = 'irrigation_events'
    
    id = Column(Integer, primary_key=True)
    crop_id = Column(Integer, ForeignKey('crops.id'))
    irrigation_date = Column(DateTime)
    amount = Column(Float)  # mm
    irrigation_method = Column(String(100))
    duration = Column(Float)  # hours
    
    # Relationships
    crop = relationship("Crop", back_populates="irrigation_events")
    
    def __repr__(self):
        return f"<IrrigationEvent(crop_id={self.crop_id}, date='{self.irrigation_date}')>"

class PesticideApplication(Base):
    __tablename__ = 'pesticide_applications'
    
    id = Column(Integer, primary_key=True)
    crop_id = Column(Integer, ForeignKey('crops.id'))
    application_date = Column(DateTime)
    pesticide_name = Column(String(100))
    target_pest = Column(String(100))
    amount = Column(Float)  # L/ha or kg/ha
    application_method = Column(String(100))
    
    # Relationships
    crop = relationship("Crop", back_populates="pesticide_applications")
    
    def __repr__(self):
        return f"<PesticideApplication(crop_id={self.crop_id}, date='{self.application_date}')>"

# Create database tables
def init_db():
    Base.metadata.create_all(engine)
    
# Function to get a database session
def get_db_session():
    return Session()

# Initialize database if this file is run directly
if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")