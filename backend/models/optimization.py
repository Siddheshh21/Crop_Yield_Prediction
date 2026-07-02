import numpy as np
import pandas as pd

class FertilizerOptimizer:
    """Optimize fertilizer application based on soil nutrients and crop requirements"""
    
    def __init__(self):
        # Crop nutrient requirements (simplified for demo)
        self.crop_requirements = {
            'rice': {'n': 120, 'p': 60, 'k': 60},
            'wheat': {'n': 100, 'p': 50, 'k': 50},
            'maize': {'n': 150, 'p': 65, 'k': 65},
            'cotton': {'n': 110, 'p': 55, 'k': 80},
            # Default for other crops
            'default': {'n': 100, 'p': 50, 'k': 50}
        }
    
    def optimize(self, features):
        """
        Optimize fertilizer application
        
        Args:
            features (dict): Input features including soil nutrients
            
        Returns:
            dict: Recommended fertilizer application in kg/ha
        """
        crop_type = features.get('crop_type', 'default')
        soil_n = features.get('soil_n', 0)
        soil_p = features.get('soil_p', 0)
        soil_k = features.get('soil_k', 0)
        
        # Get crop requirements
        requirements = self.crop_requirements.get(crop_type, self.crop_requirements['default'])
        
        # Calculate deficits (simplified)
        n_deficit = max(0, requirements['n'] - soil_n)
        p_deficit = max(0, requirements['p'] - soil_p)
        k_deficit = max(0, requirements['k'] - soil_k)
        
        # Calculate recommended application rates
        # In a real model, this would be more sophisticated
        n_recommendation = n_deficit * 2.2  # Factor for conversion to fertilizer
        p_recommendation = p_deficit * 2.5
        k_recommendation = k_deficit * 1.8
        
        return {
            'n_kg_per_ha': round(n_recommendation, 1),
            'p_kg_per_ha': round(p_recommendation, 1),
            'k_kg_per_ha': round(k_recommendation, 1),
            'total_cost_estimate': round(n_recommendation * 1.2 + p_recommendation * 1.5 + k_recommendation * 0.8, 2),
            'application_schedule': self._generate_schedule(crop_type)
        }
    
    def _generate_schedule(self, crop_type):
        """Generate a fertilizer application schedule based on crop type"""
        if crop_type == 'rice':
            return [
                {'stage': 'Basal', 'n_percent': 40, 'p_percent': 100, 'k_percent': 50},
                {'stage': 'Tillering', 'n_percent': 30, 'p_percent': 0, 'k_percent': 25},
                {'stage': 'Panicle Initiation', 'n_percent': 30, 'p_percent': 0, 'k_percent': 25}
            ]
        elif crop_type == 'wheat':
            return [
                {'stage': 'Sowing', 'n_percent': 50, 'p_percent': 100, 'k_percent': 100},
                {'stage': 'Crown Root Initiation', 'n_percent': 25, 'p_percent': 0, 'k_percent': 0},
                {'stage': 'Tillering', 'n_percent': 25, 'p_percent': 0, 'k_percent': 0}
            ]
        else:
            # Default schedule
            return [
                {'stage': 'Planting', 'n_percent': 50, 'p_percent': 100, 'k_percent': 50},
                {'stage': 'Vegetative Growth', 'n_percent': 25, 'p_percent': 0, 'k_percent': 25},
                {'stage': 'Reproductive Stage', 'n_percent': 25, 'p_percent': 0, 'k_percent': 25}
            ]


class IrrigationPlanner:
    """Plan irrigation schedules based on rainfall and crop water requirements"""
    
    def __init__(self):
        # Crop water requirements in mm (simplified)
        self.crop_water_req = {
            'rice': 1200,
            'wheat': 450,
            'maize': 500,
            'cotton': 700,
            'default': 500
        }
        
        # Crop growth stages and water sensitivity
        self.crop_stages = {
            'rice': [
                {'name': 'Nursery', 'days': 25, 'sensitivity': 'medium'},
                {'name': 'Vegetative', 'days': 30, 'sensitivity': 'medium'},
                {'name': 'Reproductive', 'days': 35, 'sensitivity': 'high'},
                {'name': 'Ripening', 'days': 30, 'sensitivity': 'low'}
            ],
            'wheat': [
                {'name': 'Germination', 'days': 15, 'sensitivity': 'high'},
                {'name': 'Tillering', 'days': 25, 'sensitivity': 'medium'},
                {'name': 'Stem Extension', 'days': 30, 'sensitivity': 'high'},
                {'name': 'Heading', 'days': 30, 'sensitivity': 'high'},
                {'name': 'Ripening', 'days': 20, 'sensitivity': 'low'}
            ],
            # Default stages
            'default': [
                {'name': 'Early Growth', 'days': 30, 'sensitivity': 'medium'},
                {'name': 'Vegetative', 'days': 40, 'sensitivity': 'medium'},
                {'name': 'Reproductive', 'days': 40, 'sensitivity': 'high'},
                {'name': 'Maturation', 'days': 20, 'sensitivity': 'low'}
            ]
        }
    
    def plan(self, features):
        """
        Plan irrigation schedule
        
        Args:
            features (dict): Input features including rainfall and irrigation percentage
            
        Returns:
            dict: Recommended irrigation schedule
        """
        crop_type = features.get('crop_type', 'default')
        rainfall_mm = features.get('rainfall_mm', 0)
        temperature = features.get('temperature', 25)
        
        # Get crop water requirement
        total_water_req = self.crop_water_req.get(crop_type, self.crop_water_req['default'])
        
        # Adjust for temperature (simplified)
        if temperature > 30:
            total_water_req *= 1.2
        elif temperature < 20:
            total_water_req *= 0.8
        
        # Calculate irrigation requirement
        irrigation_req = max(0, total_water_req - rainfall_mm)
        
        # Get crop stages
        stages = self.crop_stages.get(crop_type, self.crop_stages['default'])
        
        # Generate irrigation schedule
        schedule = []
        total_days = sum(stage['days'] for stage in stages)
        
        for stage in stages:
            # Calculate water allocation based on stage sensitivity and duration
            if stage['sensitivity'] == 'high':
                factor = 1.3
            elif stage['sensitivity'] == 'medium':
                factor = 1.0
            else:  # low
                factor = 0.7
            
            stage_water = (irrigation_req * stage['days'] / total_days) * factor
            
            # Calculate irrigation frequency based on sensitivity
            if stage['sensitivity'] == 'high':
                frequency_days = 3
            elif stage['sensitivity'] == 'medium':
                frequency_days = 5
            else:  # low
                frequency_days = 7
            
            schedule.append({
                'stage': stage['name'],
                'duration_days': stage['days'],
                'water_requirement_mm': round(stage_water, 1),
                'irrigation_frequency_days': frequency_days,
                'water_per_irrigation_mm': round(stage_water / (stage['days'] / frequency_days), 1)
            })
        
        return {
            'total_irrigation_requirement_mm': round(irrigation_req, 1),
            'schedule': schedule,
            'water_saving_potential': self._calculate_water_saving(irrigation_req)
        }
    
    def _calculate_water_saving(self, irrigation_req):
        """Calculate potential water savings with efficient irrigation methods"""
        return {
            'drip_irrigation': {
                'saving_percent': 30,
                'water_saved_mm': round(irrigation_req * 0.3, 1)
            },
            'sprinkler': {
                'saving_percent': 20,
                'water_saved_mm': round(irrigation_req * 0.2, 1)
            }
        }


class SeedRateRecommender:
    """Recommend optimal seed rate based on crop and conditions"""
    
    def __init__(self):
        # Base seed rates in kg/ha
        self.base_seed_rates = {
            'rice': 60,
            'wheat': 100,
            'maize': 20,
            'cotton': 15,
            'default': 50
        }
    
    def recommend(self, features):
        """
        Recommend seed rate
        
        Args:
            features (dict): Input features
            
        Returns:
            dict: Recommended seed rate
        """
        crop_type = features.get('crop_type', 'default')
        soil_organic_carbon = features.get('soil_organic_carbon', 0.5)
        
        # Get base seed rate
        base_rate = self.base_seed_rates.get(crop_type, self.base_seed_rates['default'])
        
        # Adjust for soil fertility (simplified)
        if soil_organic_carbon < 0.4:
            fertility_factor = 1.1  # Increase seed rate for poor soils
        elif soil_organic_carbon > 0.8:
            fertility_factor = 0.9  # Decrease seed rate for fertile soils
        else:
            fertility_factor = 1.0
        
        recommended_rate = base_rate * fertility_factor
        
        return {
            'recommended_seed_rate_kg_per_ha': round(recommended_rate, 1),
            'seed_spacing_cm': self._calculate_spacing(crop_type, recommended_rate),
            'expected_germination_rate': 85,  # Percentage
            'cost_estimate': round(recommended_rate * self._get_seed_cost(crop_type), 2)
        }
    
    def _calculate_spacing(self, crop_type, seed_rate):
        """Calculate recommended seed spacing"""
        if crop_type == 'rice':
            return {'row_spacing': 20, 'plant_spacing': 15}
        elif crop_type == 'wheat':
            return {'row_spacing': 22.5, 'plant_spacing': 5}
        elif crop_type == 'maize':
            return {'row_spacing': 60, 'plant_spacing': 20}
        elif crop_type == 'cotton':
            return {'row_spacing': 90, 'plant_spacing': 60}
        else:
            return {'row_spacing': 30, 'plant_spacing': 15}
    
    def _get_seed_cost(self, crop_type):
        """Get seed cost per kg (simplified)"""
        seed_costs = {
            'rice': 40,
            'wheat': 30,
            'maize': 200,
            'cotton': 500,
            'default': 100
        }
        return seed_costs.get(crop_type, seed_costs['default'])


class PesticideManager:
    """Manage pesticide application based on crop health and conditions"""
    
    def __init__(self):
        # Common pests by crop
        self.common_pests = {
            'rice': ['Stem borer', 'Leaf folder', 'Brown planthopper'],
            'wheat': ['Aphids', 'Termites', 'Pink stem borer'],
            'maize': ['Fall armyworm', 'Stem borer', 'Aphids'],
            'cotton': ['Bollworm', 'Whitefly', 'Thrips'],
            'default': ['Aphids', 'Thrips', 'Caterpillars']
        }
        
        # Risk factors
        self.risk_factors = {
            'high_humidity': {'threshold': 80, 'impact': 'increases fungal disease risk'},
            'high_temperature': {'threshold': 35, 'impact': 'increases insect pest population'},
            'low_ndvi': {'threshold': 0.4, 'impact': 'indicates potential pest damage'}
        }
    
    def manage(self, features):
        """
        Recommend pesticide management strategy
        
        Args:
            features (dict): Input features
            
        Returns:
            dict: Pesticide management recommendations
        """
        crop_type = features.get('crop_type', 'default')
        humidity = features.get('humidity', 60)
        temperature = features.get('temperature', 25)
        ndvi = features.get('ndvi', 0.5)
        
        # Identify risks
        risks = []
        if humidity > self.risk_factors['high_humidity']['threshold']:
            risks.append({
                'factor': 'High humidity',
                'value': humidity,
                'impact': self.risk_factors['high_humidity']['impact']
            })
        
        if temperature > self.risk_factors['high_temperature']['threshold']:
            risks.append({
                'factor': 'High temperature',
                'value': temperature,
                'impact': self.risk_factors['high_temperature']['impact']
            })
        
        if ndvi < self.risk_factors['low_ndvi']['threshold']:
            risks.append({
                'factor': 'Low NDVI',
                'value': ndvi,
                'impact': self.risk_factors['low_ndvi']['impact']
            })
        
        # Calculate risk level
        risk_level = len(risks)
        if risk_level == 0:
            risk_category = 'low'
            monitoring_frequency = 'weekly'
        elif risk_level == 1:
            risk_category = 'moderate'
            monitoring_frequency = 'twice a week'
        else:
            risk_category = 'high'
            monitoring_frequency = 'daily'
        
        # Get potential pests
        potential_pests = self.common_pests.get(crop_type, self.common_pests['default'])
        
        # Generate recommendations
        recommendations = []
        if risk_category == 'low':
            recommendations.append('Implement regular monitoring for early detection')
            recommendations.append('Consider biological control methods')
        elif risk_category == 'moderate':
            recommendations.append('Increase monitoring frequency')
            recommendations.append('Apply targeted biological controls')
            recommendations.append('Consider spot treatment with low-toxicity pesticides')
        else:  # high
            recommendations.append('Implement intensive monitoring')
            recommendations.append('Apply integrated pest management strategies')
            recommendations.append('Consider controlled application of appropriate pesticides')
            recommendations.append('Consult with local agricultural extension for specific guidance')
        
        return {
            'risk_assessment': {
                'risk_level': risk_category,
                'risk_factors': risks
            },
            'potential_pests': potential_pests,
            'monitoring_frequency': monitoring_frequency,
            'recommendations': recommendations,
            'sustainable_alternatives': self._get_sustainable_alternatives(crop_type)
        }
    
    def _get_sustainable_alternatives(self, crop_type):
        """Get sustainable pest management alternatives"""
        common_alternatives = [
            'Neem-based organic pesticides',
            'Beneficial insects (ladybugs, lacewings)',
            'Pheromone traps for monitoring',
            'Crop rotation to break pest cycles'
        ]
        
        crop_specific = {
            'rice': ['Ducks for weed and pest control', 'Azolla as biofertilizer'],
            'wheat': ['Yellow sticky traps for aphids', 'Trichoderma for root health'],
            'maize': ['Push-pull technology with companion plants', 'Bacillus thuringiensis (Bt) sprays'],
            'cotton': ['Trap crops like okra or marigold', 'Trichogramma cards for egg parasitoids']
        }
        
        return common_alternatives + crop_specific.get(crop_type, [])