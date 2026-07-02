import requests
import json
import os
import datetime
from dotenv import load_dotenv
import numpy as np
import pandas as pd
from sentinelhub import SHConfig, BBox, CRS, DataCollection, SentinelHubRequest, MimeType
from sentinelhub import bbox_to_dimensions, DownloadFailedException

# Load environment variables
load_dotenv()

# NASA POWER API
NASA_POWER_BASE_URL = "https://power.larc.nasa.gov/api/temporal/daily/point"

def fetch_nasa_power_data(latitude, longitude, start_date, end_date, parameters=None):
    """
    Fetch weather and solar radiation data from NASA POWER API
    
    Args:
        latitude (float): Latitude of the location
        longitude (float): Longitude of the location
        start_date (str): Start date in format YYYYMMDD
        end_date (str): End date in format YYYYMMDD
        parameters (list): List of parameters to fetch, defaults to common agricultural parameters
        
    Returns:
        dict: JSON response from NASA POWER API
    """
    if parameters is None:
        parameters = [
            "T2M",          # Temperature at 2 Meters (°C)
            "T2M_MAX",      # Maximum Temperature at 2 Meters (°C)
            "T2M_MIN",      # Minimum Temperature at 2 Meters (°C)
            "PRECTOTCORR",  # Precipitation (mm/day)
            "RH2M",         # Relative Humidity at 2 Meters (%)
            "WS2M",         # Wind Speed at 2 Meters (m/s)
            "ALLSKY_SFC_SW_DWN"  # All Sky Surface Shortwave Downward Irradiance (W/m^2)
        ]
    
    params = {
        "start": start_date,
        "end": end_date,
        "latitude": latitude,
        "longitude": longitude,
        "community": "AG",
        "parameters": ",".join(parameters),
        "format": "JSON",
        "user": "anonymous"
    }
    
    try:
        response = requests.get(NASA_POWER_BASE_URL, params=params)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error fetching NASA POWER data: {e}")
        return None

def process_nasa_power_data(nasa_data):
    """
    Process NASA POWER API response into a pandas DataFrame
    
    Args:
        nasa_data (dict): JSON response from NASA POWER API
        
    Returns:
        pandas.DataFrame: Processed weather data
    """
    if not nasa_data or "properties" not in nasa_data:
        return None
    
    try:
        # Extract the parameters and their values
        parameters = nasa_data["parameters"]
        parameter_info = nasa_data["parameters"]
        
        # Get the time series data
        time_series = nasa_data["properties"]["parameter"]
        
        # Convert to DataFrame
        df = pd.DataFrame.from_dict(time_series)
        
        # Reset index to datetime
        df.index = pd.to_datetime(df.index)
        
        # Add metadata
        metadata = {
            "source": "NASA POWER",
            "latitude": nasa_data["geometry"]["coordinates"][1],
            "longitude": nasa_data["geometry"]["coordinates"][0],
            "elevation": nasa_data["properties"]["parameter"]["elevation"],
            "units": {param: parameter_info[param]["units"] for param in parameters}
        }
        
        return {"data": df, "metadata": metadata}
    except Exception as e:
        print(f"Error processing NASA POWER data: {e}")
        return None

# Sentinel Hub API
def initialize_sentinel_config():
    """
    Initialize Sentinel Hub configuration
    
    Returns:
        SHConfig: Sentinel Hub configuration
    """
    config = SHConfig()
    
    # Set credentials from environment variables
    config.sh_client_id = os.getenv("SENTINEL_CLIENT_ID")
    config.sh_client_secret = os.getenv("SENTINEL_CLIENT_SECRET")
    
    if not config.sh_client_id or not config.sh_client_secret:
        print("Warning: Sentinel Hub credentials not found. Using demo credentials.")
        config = SHConfig.load_default()
    
    return config

def get_sentinel_ndvi(latitude, longitude, width, height, date, config=None):
    """
    Get NDVI (Normalized Difference Vegetation Index) from Sentinel-2 imagery
    
    Args:
        latitude (float): Center latitude
        longitude (float): Center longitude
        width (int): Width of the bounding box in meters
        height (int): Height of the bounding box in meters
        date (str): Date in format YYYY-MM-DD
        config (SHConfig, optional): Sentinel Hub configuration
        
    Returns:
        dict: NDVI data and metadata
    """
    if config is None:
        config = initialize_sentinel_config()
    
    # Create a bounding box around the point
    buffer = 0.01  # Approximately 1km at the equator
    bbox = BBox(bbox=[longitude-buffer, latitude-buffer, longitude+buffer, latitude+buffer], crs=CRS.WGS84)
    bbox_size = bbox_to_dimensions(bbox, resolution=10)
    
    # Define the NDVI evalscript
    evalscript_ndvi = """
    //VERSION=3
    function setup() {
        return {
            input: [{
                bands: ["B04", "B08"],
                units: "DN"
            }],
            output: {
                bands: 1,
                sampleType: "FLOAT32"
            }
        };
    }

    function evaluatePixel(sample) {
        let ndvi = (sample.B08 - sample.B04) / (sample.B08 + sample.B04);
        return [ndvi];
    }
    """
    
    try:
        # Create a request for NDVI
        request_ndvi = SentinelHubRequest(
            evalscript=evalscript_ndvi,
            input_data=[
                SentinelHubRequest.input_data(
                    data_collection=DataCollection.SENTINEL2_L2A,
                    time_interval=(date, date)
                )
            ],
            responses=[
                SentinelHubRequest.output_response("default", MimeType.TIFF)
            ],
            bbox=bbox,
            size=bbox_size,
            config=config
        )
        
        # Get the data
        ndvi_data = request_ndvi.get_data()
        
        if not ndvi_data:
            return None
        
        # Process the NDVI data
        ndvi_array = ndvi_data[0]
        
        # Calculate statistics
        ndvi_mean = np.nanmean(ndvi_array)
        ndvi_min = np.nanmin(ndvi_array)
        ndvi_max = np.nanmax(ndvi_array)
        ndvi_std = np.nanstd(ndvi_array)
        
        # Create result dictionary
        result = {
            "ndvi_mean": float(ndvi_mean),
            "ndvi_min": float(ndvi_min),
            "ndvi_max": float(ndvi_max),
            "ndvi_std": float(ndvi_std),
            "date": date,
            "metadata": {
                "source": "Sentinel-2",
                "latitude": latitude,
                "longitude": longitude,
                "resolution": "10m"
            }
        }
        
        return result
    except DownloadFailedException as e:
        print(f"Error downloading Sentinel data: {e}")
        return None
    except Exception as e:
        print(f"Error processing Sentinel data: {e}")
        return None

def get_sentinel_evi(latitude, longitude, width, height, date, config=None):
    """
    Get EVI (Enhanced Vegetation Index) from Sentinel-2 imagery
    
    Args:
        latitude (float): Center latitude
        longitude (float): Center longitude
        width (int): Width of the bounding box in meters
        height (int): Height of the bounding box in meters
        date (str): Date in format YYYY-MM-DD
        config (SHConfig, optional): Sentinel Hub configuration
        
    Returns:
        dict: EVI data and metadata
    """
    if config is None:
        config = initialize_sentinel_config()
    
    # Create a bounding box around the point
    buffer = 0.01  # Approximately 1km at the equator
    bbox = BBox(bbox=[longitude-buffer, latitude-buffer, longitude+buffer, latitude+buffer], crs=CRS.WGS84)
    bbox_size = bbox_to_dimensions(bbox, resolution=10)
    
    # Define the EVI evalscript
    evalscript_evi = """
    //VERSION=3
    function setup() {
        return {
            input: [{
                bands: ["B02", "B04", "B08"],
                units: "DN"
            }],
            output: {
                bands: 1,
                sampleType: "FLOAT32"
            }
        };
    }

    function evaluatePixel(sample) {
        // EVI = 2.5 * (NIR - RED) / (NIR + 6 * RED - 7.5 * BLUE + 1)
        let evi = 2.5 * (sample.B08 - sample.B04) / (sample.B08 + 6 * sample.B04 - 7.5 * sample.B02 + 1);
        return [evi];
    }
    """
    
    try:
        # Create a request for EVI
        request_evi = SentinelHubRequest(
            evalscript=evalscript_evi,
            input_data=[
                SentinelHubRequest.input_data(
                    data_collection=DataCollection.SENTINEL2_L2A,
                    time_interval=(date, date)
                )
            ],
            responses=[
                SentinelHubRequest.output_response("default", MimeType.TIFF)
            ],
            bbox=bbox,
            size=bbox_size,
            config=config
        )
        
        # Get the data
        evi_data = request_evi.get_data()
        
        if not evi_data:
            return None
        
        # Process the EVI data
        evi_array = evi_data[0]
        
        # Calculate statistics
        evi_mean = np.nanmean(evi_array)
        evi_min = np.nanmin(evi_array)
        evi_max = np.nanmax(evi_array)
        evi_std = np.nanstd(evi_array)
        
        # Create result dictionary
        result = {
            "evi_mean": float(evi_mean),
            "evi_min": float(evi_min),
            "evi_max": float(evi_max),
            "evi_std": float(evi_std),
            "date": date,
            "metadata": {
                "source": "Sentinel-2",
                "latitude": latitude,
                "longitude": longitude,
                "resolution": "10m"
            }
        }
        
        return result
    except DownloadFailedException as e:
        print(f"Error downloading Sentinel data: {e}")
        return None
    except Exception as e:
        print(f"Error processing Sentinel data: {e}")
        return None

def get_field_satellite_data(latitude, longitude, start_date, end_date, interval_days=10):
    """
    Get comprehensive satellite data for a field over a time period
    
    Args:
        latitude (float): Field latitude
        longitude (float): Field longitude
        start_date (str): Start date in format YYYY-MM-DD
        end_date (str): End date in format YYYY-MM-DD
        interval_days (int): Interval between Sentinel data acquisitions in days
        
    Returns:
        dict: Combined satellite and weather data
    """
    # Convert string dates to datetime
    start_dt = datetime.datetime.strptime(start_date, "%Y-%m-%d")
    end_dt = datetime.datetime.strptime(end_date, "%Y-%m-%d")
    
    # Get NASA POWER data for the entire period
    nasa_data = fetch_nasa_power_data(
        latitude, 
        longitude, 
        start_dt.strftime("%Y%m%d"), 
        end_dt.strftime("%Y%m%d")
    )
    processed_nasa_data = process_nasa_power_data(nasa_data)
    
    # Get Sentinel data at regular intervals
    sentinel_data = []
    config = initialize_sentinel_config()
    
    current_dt = start_dt
    while current_dt <= end_dt:
        date_str = current_dt.strftime("%Y-%m-%d")
        
        # Get NDVI
        ndvi_data = get_sentinel_ndvi(latitude, longitude, 1000, 1000, date_str, config)
        
        # Get EVI
        evi_data = get_sentinel_evi(latitude, longitude, 1000, 1000, date_str, config)
        
        # Combine the data
        if ndvi_data and evi_data:
            combined_data = {
                "date": date_str,
                "ndvi_mean": ndvi_data["ndvi_mean"],
                "ndvi_min": ndvi_data["ndvi_min"],
                "ndvi_max": ndvi_data["ndvi_max"],
                "ndvi_std": ndvi_data["ndvi_std"],
                "evi_mean": evi_data["evi_mean"],
                "evi_min": evi_data["evi_min"],
                "evi_max": evi_data["evi_max"],
                "evi_std": evi_data["evi_std"],
                "metadata": {
                    "source": "Sentinel-2",
                    "latitude": latitude,
                    "longitude": longitude,
                    "resolution": "10m"
                }
            }
            sentinel_data.append(combined_data)
        
        # Move to the next interval
        current_dt += datetime.timedelta(days=interval_days)
    
    # Combine all data
    result = {
        "weather_data": processed_nasa_data,
        "satellite_data": sentinel_data,
        "field_info": {
            "latitude": latitude,
            "longitude": longitude,
            "start_date": start_date,
            "end_date": end_date
        }
    }
    
    return result

# Function to generate synthetic satellite data for demo purposes
def generate_synthetic_satellite_data(latitude, longitude, start_date, end_date, interval_days=10):
    """
    Generate synthetic satellite data for demo purposes when API keys are not available
    
    Args:
        latitude (float): Field latitude
        longitude (float): Field longitude
        start_date (str): Start date in format YYYY-MM-DD
        end_date (str): End date in format YYYY-MM-DD
        interval_days (int): Interval between data points in days
        
    Returns:
        dict: Synthetic satellite and weather data
    """
    # Convert string dates to datetime
    start_dt = datetime.datetime.strptime(start_date, "%Y-%m-%d")
    end_dt = datetime.datetime.strptime(end_date, "%Y-%m-%d")
    
    # Generate synthetic weather data
    dates = []
    temp_max = []
    temp_min = []
    temp_avg = []
    rainfall = []
    humidity = []
    wind_speed = []
    solar_radiation = []
    
    current_dt = start_dt
    while current_dt <= end_dt:
        dates.append(current_dt)
        
        # Seasonal factors
        day_of_year = current_dt.timetuple().tm_yday
        seasonal_factor = np.sin(2 * np.pi * day_of_year / 365)
        
        # Temperature with seasonal variation and random noise
        base_temp = 25 + 10 * seasonal_factor
        temp_max.append(base_temp + np.random.uniform(0, 5))
        temp_min.append(base_temp - np.random.uniform(0, 8))
        temp_avg.append(base_temp + np.random.uniform(-2, 2))
        
        # Rainfall with seasonal variation
        rain_factor = max(0, seasonal_factor + 0.5)
        rainfall.append(max(0, 5 * rain_factor * np.random.exponential(1)))
        
        # Humidity
        humidity.append(min(100, max(30, 60 + 20 * rain_factor + np.random.uniform(-10, 10))))
        
        # Wind speed
        wind_speed.append(max(0, 5 + np.random.normal(0, 2)))
        
        # Solar radiation
        solar_radiation.append(max(0, 800 - 300 * rain_factor + np.random.uniform(-100, 100)))
        
        current_dt += datetime.timedelta(days=1)
    
    # Create weather DataFrame
    weather_df = pd.DataFrame({
        'T2M_MAX': temp_max,
        'T2M_MIN': temp_min,
        'T2M': temp_avg,
        'PRECTOTCORR': rainfall,
        'RH2M': humidity,
        'WS2M': wind_speed,
        'ALLSKY_SFC_SW_DWN': solar_radiation
    }, index=dates)
    
    # Generate synthetic satellite data
    sentinel_data = []
    
    current_dt = start_dt
    while current_dt <= end_dt:
        date_str = current_dt.strftime("%Y-%m-%d")
        
        # Day of year for seasonal growth pattern
        day_of_year = current_dt.timetuple().tm_yday
        
        # Simulate crop growth cycle with NDVI and EVI
        # NDVI and EVI increase during growth, plateau, then decrease at harvest
        growth_stage = min(1.0, (current_dt - start_dt).days / 90)
        if growth_stage >= 1.0:
            decay_stage = min(1.0, ((current_dt - start_dt).days - 90) / 60)
            ndvi_base = max(0.2, 0.8 - 0.6 * decay_stage)
            evi_base = max(0.15, 0.7 - 0.55 * decay_stage)
        else:
            ndvi_base = 0.2 + 0.6 * growth_stage
            evi_base = 0.15 + 0.55 * growth_stage
        
        # Add random variation
        ndvi_mean = min(1.0, max(0.0, ndvi_base + np.random.normal(0, 0.05)))
        evi_mean = min(1.0, max(0.0, evi_base + np.random.normal(0, 0.05)))
        
        # Create synthetic data point
        data_point = {
            "date": date_str,
            "ndvi_mean": ndvi_mean,
            "ndvi_min": max(0.0, ndvi_mean - np.random.uniform(0.05, 0.2)),
            "ndvi_max": min(1.0, ndvi_mean + np.random.uniform(0.05, 0.2)),
            "ndvi_std": np.random.uniform(0.05, 0.15),
            "evi_mean": evi_mean,
            "evi_min": max(0.0, evi_mean - np.random.uniform(0.05, 0.2)),
            "evi_max": min(1.0, evi_mean + np.random.uniform(0.05, 0.2)),
            "evi_std": np.random.uniform(0.05, 0.15),
            "metadata": {
                "source": "Synthetic Sentinel-2 Data",
                "latitude": latitude,
                "longitude": longitude,
                "resolution": "10m"
            }
        }
        sentinel_data.append(data_point)
        
        # Move to the next interval
        current_dt += datetime.timedelta(days=interval_days)
    
    # Combine all data
    result = {
        "weather_data": {
            "data": weather_df,
            "metadata": {
                "source": "Synthetic NASA POWER Data",
                "latitude": latitude,
                "longitude": longitude,
                "units": {
                    "T2M": "°C",
                    "T2M_MAX": "°C",
                    "T2M_MIN": "°C",
                    "PRECTOTCORR": "mm/day",
                    "RH2M": "%",
                    "WS2M": "m/s",
                    "ALLSKY_SFC_SW_DWN": "W/m^2"
                }
            }
        },
        "satellite_data": sentinel_data,
        "field_info": {
            "latitude": latitude,
            "longitude": longitude,
            "start_date": start_date,
            "end_date": end_date
        }
    }
    
    return result

# Main function to get satellite data (with fallback to synthetic data)
def get_satellite_data(latitude, longitude, start_date, end_date, use_synthetic=False):
    """
    Get satellite data with fallback to synthetic data if API keys are not available
    
    Args:
        latitude (float): Field latitude
        longitude (float): Field longitude
        start_date (str): Start date in format YYYY-MM-DD
        end_date (str): End date in format YYYY-MM-DD
        use_synthetic (bool): Force use of synthetic data
        
    Returns:
        dict: Satellite and weather data
    """
    if use_synthetic or not (os.getenv("SENTINEL_CLIENT_ID") and os.getenv("SENTINEL_CLIENT_SECRET")):
        print("Using synthetic satellite data")
        return generate_synthetic_satellite_data(latitude, longitude, start_date, end_date)
    else:
        try:
            return get_field_satellite_data(latitude, longitude, start_date, end_date)
        except Exception as e:
            print(f"Error getting satellite data: {e}. Falling back to synthetic data.")
            return generate_synthetic_satellite_data(latitude, longitude, start_date, end_date)

if __name__ == "__main__":
    # Example usage
    latitude = 18.52
    longitude = 73.86
    start_date = "2023-01-01"
    end_date = "2023-06-30"
    
    # Get satellite data (will use synthetic data if API keys are not available)
    data = get_satellite_data(latitude, longitude, start_date, end_date)
    
    print(f"Retrieved {len(data['satellite_data'])} satellite data points")
    if 'data' in data['weather_data']:
        print(f"Retrieved {len(data['weather_data']['data'])} weather data points")
    
    # Print sample data
    if data['satellite_data']:
        print("\nSample satellite data:")
        print(json.dumps(data['satellite_data'][0], indent=2))
    
    if 'data' in data['weather_data']:
        print("\nSample weather data:")
        print(data['weather_data']['data'].head())