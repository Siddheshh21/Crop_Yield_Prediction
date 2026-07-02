import sys
import os
import datetime
import random
import json

# Add the parent directory to the path so we can import the models
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.database import (
    init_db, get_db_session, User, Farm, Field, Crop, SoilTest, 
    WeatherData, SatelliteData, YieldPrediction, Recommendation,
    FertilizerApplication, IrrigationEvent, PesticideApplication
)

def create_sample_data():
    """Create sample data for the application"""
    session = get_db_session()
    
    # Create sample users
    users = [
        User(
            username="farmer1",
            email="farmer1@example.com",
            password_hash="hashed_password_1",  # In production, use proper password hashing
            preferred_language="en"
        ),
        User(
            username="farmer2",
            email="farmer2@example.com",
            password_hash="hashed_password_2",
            preferred_language="hi"
        ),
        User(
            username="farmer3",
            email="farmer3@example.com",
            password_hash="hashed_password_3",
            preferred_language="mr"
        )
    ]
    session.add_all(users)
    session.commit()
    
    # Create sample farms
    farms = [
        Farm(
            name="Green Acres",
            location="Maharashtra, India",
            area=25.5,
            user_id=1,
            soil_type="loam",
            boundaries=json.dumps({
                "type": "Polygon",
                "coordinates": [
                    [
                        [73.856, 18.516],
                        [73.866, 18.516],
                        [73.866, 18.526],
                        [73.856, 18.526],
                        [73.856, 18.516]
                    ]
                ]
            })
        ),
        Farm(
            name="Sunshine Fields",
            location="Punjab, India",
            area=15.2,
            user_id=2,
            soil_type="clay",
            boundaries=json.dumps({
                "type": "Polygon",
                "coordinates": [
                    [
                        [75.841, 30.901],
                        [75.851, 30.901],
                        [75.851, 30.911],
                        [75.841, 30.911],
                        [75.841, 30.901]
                    ]
                ]
            })
        )
    ]
    session.add_all(farms)
    session.commit()
    
    # Create sample fields
    fields = [
        Field(
            name="North Field",
            farm_id=1,
            area=10.2,
            soil_type="loam",
            soil_ph=6.5,
            nitrogen=80,
            phosphorus=40,
            potassium=60,
            boundaries=json.dumps({
                "type": "Polygon",
                "coordinates": [
                    [
                        [73.856, 18.516],
                        [73.861, 18.516],
                        [73.861, 18.521],
                        [73.856, 18.521],
                        [73.856, 18.516]
                    ]
                ]
            })
        ),
        Field(
            name="South Field",
            farm_id=1,
            area=15.3,
            soil_type="clay loam",
            soil_ph=7.2,
            nitrogen=65,
            phosphorus=35,
            potassium=50,
            boundaries=json.dumps({
                "type": "Polygon",
                "coordinates": [
                    [
                        [73.861, 18.516],
                        [73.866, 18.516],
                        [73.866, 18.521],
                        [73.861, 18.521],
                        [73.861, 18.516]
                    ]
                ]
            })
        ),
        Field(
            name="East Field",
            farm_id=2,
            area=7.8,
            soil_type="clay",
            soil_ph=6.8,
            nitrogen=70,
            phosphorus=45,
            potassium=55,
            boundaries=json.dumps({
                "type": "Polygon",
                "coordinates": [
                    [
                        [75.841, 30.901],
                        [75.846, 30.901],
                        [75.846, 30.906],
                        [75.841, 30.906],
                        [75.841, 30.901]
                    ]
                ]
            })
        )
    ]
    session.add_all(fields)
    session.commit()
    
    # Create sample crops
    current_year = datetime.datetime.now().year
    crops = [
        Crop(
            field_id=1,
            crop_type="wheat",
            variety="HD-2967",
            planting_date=datetime.datetime(current_year-1, 11, 15),
            harvest_date=datetime.datetime(current_year, 4, 10),
            seed_rate=100,
            actual_yield=45.2,
            season="rabi",
            year=current_year
        ),
        Crop(
            field_id=2,
            crop_type="rice",
            variety="Basmati-1121",
            planting_date=datetime.datetime(current_year, 6, 20),
            harvest_date=datetime.datetime(current_year, 11, 5),
            seed_rate=25,
            actual_yield=None,  # Not yet harvested
            season="kharif",
            year=current_year
        ),
        Crop(
            field_id=3,
            crop_type="cotton",
            variety="Bt Cotton",
            planting_date=datetime.datetime(current_year, 5, 10),
            harvest_date=datetime.datetime(current_year, 11, 25),
            seed_rate=15,
            actual_yield=None,  # Not yet harvested
            season="kharif",
            year=current_year
        )
    ]
    session.add_all(crops)
    session.commit()
    
    # Create sample soil tests
    soil_tests = [
        SoilTest(
            field_id=1,
            test_date=datetime.datetime(current_year, 3, 15),
            ph=6.5,
            nitrogen=80,
            phosphorus=40,
            potassium=60,
            organic_matter=1.8,
            texture="loam"
        ),
        SoilTest(
            field_id=2,
            test_date=datetime.datetime(current_year, 3, 15),
            ph=7.2,
            nitrogen=65,
            phosphorus=35,
            potassium=50,
            organic_matter=1.5,
            texture="clay loam"
        ),
        SoilTest(
            field_id=3,
            test_date=datetime.datetime(current_year, 4, 10),
            ph=6.8,
            nitrogen=70,
            phosphorus=45,
            potassium=55,
            organic_matter=1.6,
            texture="clay"
        )
    ]
    session.add_all(soil_tests)
    session.commit()
    
    # Create sample weather data (for Maharashtra location)
    weather_data = []
    start_date = datetime.datetime(current_year, 1, 1)
    for i in range(180):  # 6 months of data
        date = start_date + datetime.timedelta(days=i)
        # Seasonal variations
        season_factor = 1 + 0.5 * (i / 180)  # Temperature increases as we move into summer
        rainfall_factor = 0.1 + 2 * (i / 180)  # Rainfall increases as monsoon approaches
        
        weather_data.append(
            WeatherData(
                date=date,
                location="Maharashtra, India",
                temperature_min=15 + 5 * season_factor + random.uniform(-2, 2),
                temperature_max=28 + 7 * season_factor + random.uniform(-3, 3),
                temperature_avg=22 + 6 * season_factor + random.uniform(-2, 2),
                rainfall=max(0, 5 * rainfall_factor * random.uniform(0, 10)),
                humidity=60 + 20 * rainfall_factor + random.uniform(-10, 10),
                wind_speed=5 + random.uniform(-2, 5),
                solar_radiation=800 + random.uniform(-100, 100)
            )
        )
    session.add_all(weather_data)
    session.commit()
    
    # Create sample satellite data
    satellite_data = []
    for field_id in [1, 2, 3]:
        start_date = datetime.datetime(current_year, 1, 1)
        for i in range(0, 180, 10):  # Every 10 days for 6 months
            date = start_date + datetime.timedelta(days=i)
            # NDVI increases as crop grows, then plateaus, then decreases at harvest
            growth_factor = min(1.0, i / 90) if i < 90 else max(0.3, 1.0 - (i - 90) / 90)
            
            satellite_data.append(
                SatelliteData(
                    field_id=field_id,
                    date=date,
                    ndvi=0.3 + 0.5 * growth_factor + random.uniform(-0.05, 0.05),
                    evi=0.2 + 0.6 * growth_factor + random.uniform(-0.05, 0.05),
                    lai=0.5 + 4.5 * growth_factor + random.uniform(-0.3, 0.3),
                    image_url=f"https://example.com/satellite/{field_id}/{date.strftime('%Y-%m-%d')}.jpg",
                    source="sentinel"
                )
            )
    session.add_all(satellite_data)
    session.commit()
    
    # Create sample yield predictions
    yield_predictions = [
        YieldPrediction(
            user_id=1,
            crop_id=1,
            prediction_date=datetime.datetime(current_year-1, 12, 15),
            predicted_yield=42.8,
            confidence_score=0.85,
            input_parameters=json.dumps({
                "crop_type": "wheat",
                "soil_type": "loam",
                "nitrogen": 80,
                "phosphorus": 40,
                "potassium": 60,
                "ph": 6.5,
                "rainfall": 800,
                "temperature": 25,
                "humidity": 60,
                "irrigation": 500
            }),
            feature_importance=json.dumps({
                "nitrogen": 0.25,
                "rainfall": 0.20,
                "temperature": 0.18,
                "irrigation": 0.15,
                "phosphorus": 0.10,
                "potassium": 0.05,
                "ph": 0.04,
                "humidity": 0.03
            })
        ),
        YieldPrediction(
            user_id=2,
            crop_id=2,
            prediction_date=datetime.datetime(current_year, 7, 10),
            predicted_yield=55.3,
            confidence_score=0.78,
            input_parameters=json.dumps({
                "crop_type": "rice",
                "soil_type": "clay loam",
                "nitrogen": 65,
                "phosphorus": 35,
                "potassium": 50,
                "ph": 7.2,
                "rainfall": 1200,
                "temperature": 28,
                "humidity": 75,
                "irrigation": 800
            }),
            feature_importance=json.dumps({
                "rainfall": 0.30,
                "irrigation": 0.25,
                "nitrogen": 0.20,
                "temperature": 0.10,
                "humidity": 0.08,
                "phosphorus": 0.04,
                "potassium": 0.02,
                "ph": 0.01
            })
        )
    ]
    session.add_all(yield_predictions)
    session.commit()
    
    # Create sample recommendations
    recommendations = [
        Recommendation(
            prediction_id=1,
            category="fertilizer",
            recommendation_text="Apply 120 kg/ha of nitrogen in split doses: 40% at sowing, 40% at tillering, and 20% at heading stage.",
            recommendation_data=json.dumps({
                "nitrogen": 120,
                "phosphorus": 60,
                "potassium": 40,
                "application_schedule": [
                    {"stage": "sowing", "percentage": 40},
                    {"stage": "tillering", "percentage": 40},
                    {"stage": "heading", "percentage": 20}
                ]
            })
        ),
        Recommendation(
            prediction_id=1,
            category="irrigation",
            recommendation_text="Schedule irrigation at critical growth stages: crown root initiation, tillering, jointing, flowering, and grain filling.",
            recommendation_data=json.dumps({
                "total_water_requirement": 450,
                "irrigation_schedule": [
                    {"stage": "crown_root_initiation", "amount": 60, "days_after_sowing": 21},
                    {"stage": "tillering", "amount": 70, "days_after_sowing": 45},
                    {"stage": "jointing", "amount": 80, "days_after_sowing": 65},
                    {"stage": "flowering", "amount": 120, "days_after_sowing": 85},
                    {"stage": "grain_filling", "amount": 120, "days_after_sowing": 105}
                ]
            })
        ),
        Recommendation(
            prediction_id=2,
            category="fertilizer",
            recommendation_text="Apply 100 kg/ha of nitrogen in three split doses: 30% at transplanting, 40% at tillering, and 30% at panicle initiation.",
            recommendation_data=json.dumps({
                "nitrogen": 100,
                "phosphorus": 50,
                "potassium": 50,
                "application_schedule": [
                    {"stage": "transplanting", "percentage": 30},
                    {"stage": "tillering", "percentage": 40},
                    {"stage": "panicle_initiation", "percentage": 30}
                ]
            })
        ),
        Recommendation(
            prediction_id=2,
            category="irrigation",
            recommendation_text="Maintain 5 cm standing water from transplanting to grain filling stage. Drain field 10 days before harvest.",
            recommendation_data=json.dumps({
                "total_water_requirement": 1200,
                "water_depth": 5,
                "irrigation_schedule": [
                    {"stage": "transplanting_to_tillering", "water_management": "continuous_flooding", "days": 30},
                    {"stage": "tillering_to_panicle_initiation", "water_management": "alternate_wetting_drying", "days": 30},
                    {"stage": "panicle_initiation_to_flowering", "water_management": "continuous_flooding", "days": 30},
                    {"stage": "flowering_to_grain_filling", "water_management": "continuous_flooding", "days": 20},
                    {"stage": "pre_harvest", "water_management": "drainage", "days": 10}
                ]
            })
        )
    ]
    session.add_all(recommendations)
    session.commit()
    
    # Create sample fertilizer applications
    fertilizer_applications = [
        FertilizerApplication(
            crop_id=1,
            application_date=datetime.datetime(current_year-1, 11, 15),
            fertilizer_type="DAP",
            amount=100,
            nitrogen_content=18,
            phosphorus_content=46,
            potassium_content=0,
            application_method="broadcast"
        ),
        FertilizerApplication(
            crop_id=1,
            application_date=datetime.datetime(current_year, 1, 5),
            fertilizer_type="Urea",
            amount=80,
            nitrogen_content=46,
            phosphorus_content=0,
            potassium_content=0,
            application_method="top dressing"
        ),
        FertilizerApplication(
            crop_id=2,
            application_date=datetime.datetime(current_year, 6, 20),
            fertilizer_type="NPK 10-26-26",
            amount=120,
            nitrogen_content=10,
            phosphorus_content=26,
            potassium_content=26,
            application_method="basal application"
        )
    ]
    session.add_all(fertilizer_applications)
    session.commit()
    
    # Create sample irrigation events
    irrigation_events = [
        IrrigationEvent(
            crop_id=1,
            irrigation_date=datetime.datetime(current_year-1, 12, 10),
            amount=60,
            irrigation_method="flood",
            duration=3.5
        ),
        IrrigationEvent(
            crop_id=1,
            irrigation_date=datetime.datetime(current_year, 1, 15),
            amount=70,
            irrigation_method="flood",
            duration=4.0
        ),
        IrrigationEvent(
            crop_id=1,
            irrigation_date=datetime.datetime(current_year, 2, 20),
            amount=80,
            irrigation_method="flood",
            duration=4.5
        ),
        IrrigationEvent(
            crop_id=2,
            irrigation_date=datetime.datetime(current_year, 6, 25),
            amount=100,
            irrigation_method="flood",
            duration=5.0
        )
    ]
    session.add_all(irrigation_events)
    session.commit()
    
    # Create sample pesticide applications
    pesticide_applications = [
        PesticideApplication(
            crop_id=1,
            application_date=datetime.datetime(current_year, 1, 10),
            pesticide_name="Propiconazole",
            target_pest="Leaf Rust",
            amount=0.5,
            application_method="foliar spray"
        ),
        PesticideApplication(
            crop_id=2,
            application_date=datetime.datetime(current_year, 7, 15),
            pesticide_name="Carbofuran",
            target_pest="Stem Borer",
            amount=1.0,
            application_method="soil application"
        )
    ]
    session.add_all(pesticide_applications)
    session.commit()
    
    print("Sample data created successfully!")

if __name__ == "__main__":
    # Initialize the database
    init_db()
    print("Database initialized.")
    
    # Create sample data
    create_sample_data()