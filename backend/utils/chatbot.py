import google.generativeai as genai
import re
import json
from datetime import datetime
import requests

class FarmerChatbot:
    def __init__(self, api_key=None, yield_predictor=None):
        """Initialize the farmer support chatbot with Gemini API"""
        self.api_key = api_key
        self.model = None
        self.conversation_history = []
        self.yield_predictor = yield_predictor
        
        if api_key:
            try:
                genai.configure(api_key=api_key)
                self.model = genai.GenerativeModel('gemini-2.0-flash')
                print("Gemini API initialized successfully")
            except Exception as e:
                print(f"Error initializing Gemini API: {e}")
                self.model = None
    
    def detect_language(self, text):
        """Detect if the input text is in Hindi or English"""
        # Simple detection based on Devanagari script presence
        hindi_pattern = r'[\u0900-\u097F]'
        if re.search(hindi_pattern, text):
            return 'hindi'
        else:
            return 'english'
    
    def _handle_yield_prediction_query(self, user_input, language):
        """Handle yield prediction queries using the ML model"""
        if not self.yield_predictor:
            return None
            
        try:
            # Extract parameters from user input
            params = self._extract_prediction_parameters(user_input)
            if params:
                # Make prediction
                prediction = self.yield_predictor.predict(params)
                predicted_yield = prediction[0] if prediction else None
                
                if predicted_yield:
                    if language == 'hindi':
                        return f"आपकी फसल की अनुमानित उपज {predicted_yield:.2f} टन प्रति हेक्टेयर है। यह भविष्यवाणी मौसम की स्थिति, मिट्टी के गुणों और ऐतिहासिक डेटा के आधार पर की गई है।"
                    else:
                        return f"Your estimated crop yield is {predicted_yield:.2f} tons per hectare. This prediction is based on weather conditions, soil properties, and historical data."
        except Exception as e:
            print(f"Yield prediction error: {str(e)}")
            
        return None
    
    def _is_irrigation_question(self, user_input):
        """Check if the question is about irrigation"""
        irrigation_keywords = [
            'irrigation', 'water', 'sindhai', 'सिंचाई', 'पानी', 'सिंचित', 'watering',
            'flood', 'drip', 'sprinkler', 'canal', 'tubewell', 'बुआई', 'सिंचन'
        ]
        user_lower = user_input.lower()
        return any(keyword in user_lower for keyword in irrigation_keywords)
    
    def _create_irrigation_response(self, user_message, language):
        """Create specific irrigation advice with crop details"""
        # Extract crop name if mentioned
        crop_name = self._get_crop_from_question(user_message)
        
        if language == 'hindi':
            response = f"""आपका प्रश्न: {user_message}
            
            सिंचाई संबंधित विशिष्ट सलाह:"""
            
            if crop_name:
                crop_info = self.get_crop_info(crop_name, 'hindi')
                if crop_info and 'irrigation_schedule' in crop_info:
                    response += f"""

{crop_name.title()} फसल की सिंचाई विवरण:
- सिंचाई अनुसूची: {crop_info['irrigation_schedule']}
- सिंचाई विधि: {crop_info['irrigation_method']}
- पानी की आवश्यकता: {crop_info['water_requirement']}
- पानी की क्रिटिकल अवस्थाएं: {crop_info['water_critical_stages']}"""
            else:
                response += """
- गेहूं की फसल के लिए: पहली सिंचाई बुआई के 20-25 दिन बाद, दूसरी गोदनी (45-50 दिन), तीसरी फूट आने पर (70-75 दिन)
- धान की फसल के लिए: 5-7 दिन के अंतराल पर पानी रखें, जमीन गीली रखें
- कपास की फसल के लिए: पहली सिंचाई बुआई के 40-45 दिन बाद, फिर 15-20 दिन के अंतराल पर
- सिंचाई का सबसे अच्छा समय: सुबह 6-8 बजे या शाम 5-7 बजे
- पानी की बचत के लिए: ड्रिप सिंचाई या स्प्रिंकलर का प्रयोग करें"""
            
            response += "\n            \nक्या आप किसी विशेष फसल के बारे में अधिक जानकारी चाहते हैं?"
            return response
        else:
            response = f"""Your question: {user_message}
            
            Specific irrigation advice:"""
            
            if crop_name:
                crop_info = self.get_crop_info(crop_name, 'english')
                if crop_info and 'irrigation_schedule' in crop_info:
                    response += f"""

{crop_name.title()} crop irrigation details:
- Irrigation schedule: {crop_info['irrigation_schedule']}
- Irrigation method: {crop_info['irrigation_method']}
- Water requirement: {crop_info['water_requirement']}
- Water critical stages: {crop_info['water_critical_stages']}"""
            else:
                response += """
- For wheat: First irrigation 20-25 days after sowing, second at tillering (45-50 days), third at flowering (70-75 days)
- For rice: Maintain water every 5-7 days, keep soil flooded
- For cotton: First irrigation 40-45 days after sowing, then at 15-20 day intervals
- Best irrigation time: Morning 6-8 AM or evening 5-7 PM
- Water conservation: Use drip irrigation or sprinklers"""
            
            response += "\n            \nWould you like more specific information about any particular crop?"
            return response
    
    def _get_crop_from_question(self, user_input):
        """Extract crop name from user question"""
        crops = {
            'wheat': ['wheat', 'gehu', 'गेहूं', 'गेहूँ'],
            'rice': ['rice', 'chawal', 'धान', 'चावल'],
            'cotton': ['cotton', 'kapas', 'कपास'],
            'sugarcane': ['sugarcane', 'ganna', 'गन्ना'],
            'potato': ['potato', 'aloo', 'आलू'],
            'tomato': ['tomato', 'tamatar', 'टमाटर']
        }
        
        user_lower = user_input.lower()
        for crop, keywords in crops.items():
            if any(keyword in user_lower for keyword in keywords):
                return crop
        return None
    
    def _create_crop_specific_response(self, user_message, crop_name, language):
        """Create crop-specific advice"""
        crop_info = self.get_crop_info(crop_name, language)
        if not crop_info:
            return None
            
        if language == 'hindi':
            return f"""आपका प्रश्न: {user_message}
            
            {crop_name.title()} फसल की विशिष्ट जानकारी:
            - बुआई का समय: {crop_info['sowing_season']}
            - मिट्टी की आवश्यकता: {crop_info['soil_requirement']}
            - पानी की आवश्यकता: {crop_info['water_requirement']}
            - उर्वरक: {crop_info['fertilizer']}
            - उपज क्षमता: {crop_info['yield_potential']}
            """
        else:
            return f"""Your question: {user_message}
            
            Specific information for {crop_name.title()} crop:
            - Sowing time: {crop_info['sowing_season']}
            - Soil requirement: {crop_info['soil_requirement']}
            - Water requirement: {crop_info['water_requirement']}
            - Fertilizer: {crop_info['fertilizer']}
            - Yield potential: {crop_info['yield_potential']}
            """
    
    def _extract_prediction_parameters(self, user_input):
        """Extract prediction parameters from user input"""
        # Default parameters
        params = {
            'Crop': 'Wheat',
            'Season': 'Kharif',
            'State': 'Punjab',
            'soil_ph': 7.0,
            'soil_n_ppm': 50,
            'soil_p_ppm': 25,
            'soil_k_ppm': 300,
            'organic_carbon_pct': 1.5,
            'rainfall_mm': 800,
            'avg_temp_c': 25,
            'humidity_pct': 65,
            'irrigation_percent': 70,
            'ndvi_mean': 0.6,
            'sat_cloud_pct': 20
        }
        
        # Extract crop type
        crops = ['wheat', 'rice', 'corn', 'soybean', 'cotton', 'sugarcane', 'potato', 'tomato']
        user_lower = user_input.lower()
        for crop in crops:
            if crop in user_lower:
                params['Crop'] = crop.capitalize()
                break
        
        # Extract season
        if any(word in user_lower for word in ['kharif', 'monsoon', 'rainy']):
            params['Season'] = 'Kharif'
        elif any(word in user_lower for word in ['rabi', 'winter']):
            params['Season'] = 'Rabi'
        elif any(word in user_lower for word in ['summer', 'zaid']):
            params['Season'] = 'Summer'
            
        # Extract location/state (simplified)
        states = ['punjab', 'haryana', 'up', 'bihar', 'maharashtra', 'karnataka', 'tamil nadu']
        for state in states:
            if state in user_lower:
                params['State'] = state.capitalize()
                break
                
        return params

    def create_context_prompt(self, user_message, language):
        """Create a context-aware prompt for the farmer chatbot"""
        # First, check for irrigation-related questions (highest priority)
        if self._is_irrigation_question(user_message):
            return self._create_irrigation_response(user_message, language)
            
        # Second, check for crop-specific questions
        crop_info = self._get_crop_from_question(user_message)
        if crop_info:
            return self._create_crop_specific_response(user_message, crop_info, language)
            
        # Finally, check if this is a yield prediction query
        yield_response = self._handle_yield_prediction_query(user_message, language)
        if yield_response:
            return yield_response
        
        # Default context for general questions
        base_context = """You are a knowledgeable Indian agricultural expert. Provide specific, practical advice for farmers.
        
        IMPORTANT: Give direct, actionable answers - not generic explanations. For example:
        - If asked about irrigation timing, give specific days/weeks and conditions
        - If asked about fertilizers, give exact quantities and application methods
        - If asked about pests, give specific treatment recommendations
        - Always mention the crop name, timing, and local conditions when relevant
        """
        
        if language == 'hindi':
            context = """आप एक अनुभवी भारतीय कृषि विशेषज्ञ हैं। किसानों को विशिष्ट, व्यावहारिक सलाह दें।
            
            महत्वपूर्ण: सीधे, कार्यवाहक उत्तर दें - सामान्य व्याख्या नहीं। उदाहरण के लिए:
            - यदि सिंचाई के समय के बारे में पूछा जाए, तो विशिष्ट दिन/सप्ताह और परिस्थितियां बताएं
            - यदि उर्वरकों के बारे में पूछा जाए, तो सटीक मात्रा और उपयोग विधि बताएं
            - यदि कीटों के बारे में पूछा जाए, तो विशिष्ट उपचार सिफारिशें दें
            - हमेशा फसल का नाम, समय और स्थानीय परिस्थितियां उल्लेख करें
            सभी उत्तर हिंदी में दें।
            """
            instruction = f"\n\nकिसान का प्रश्न: {user_message}\n\nसीधा और विशिष्ट उत्तर दें:"
        else:
            context = base_context
            instruction = f"\n\nFarmer's question: {user_message}\n\nProvide specific and direct answer:"
        
        return context + instruction
    
    def get_weather_info(self, location=None):
        """Get current weather information for farming advice"""
        # Mock weather data - in real implementation, integrate with weather API
        weather_data = {
            "temperature": 28,
            "humidity": 65,
            "rainfall": 5.2,
            "condition": "partly_cloudy",
            "forecast": "Light rain expected in next 24 hours"
        }
        return weather_data
    
    def get_crop_info(self, crop_name, language='english'):
        """Get detailed information about specific crops including irrigation schedules"""
        crop_database = {
            'wheat': {
                'english': {
                    'sowing_season': 'Rabi (October-December)',
                    'soil_requirement': 'Well-drained loamy soil, pH 6.0-7.5',
                    'water_requirement': '400-500mm during growing season',
                    'fertilizer': 'NPK 120:60:40 kg/ha',
                    'yield_potential': '4-6 tonnes/hectare',
                    'irrigation_schedule': 'First irrigation 20-25 days after sowing, second at tillering (45-50 days), third at flowering (70-75 days), fourth at grain filling (100-110 days)',
                    'irrigation_method': 'Furrow or sprinkler irrigation recommended',
                    'water_critical_stages': 'Crown root initiation, tillering, flowering, grain filling'
                },
                'hindi': {
                    'sowing_season': 'रबी (अक्टूबर-दिसंबर)',
                    'soil_requirement': 'अच्छी तरह से निकास वाली दोमट मिट्टी, pH 6.0-7.5',
                    'water_requirement': 'वृद्धि के मौसम में 400-500mm पानी',
                    'fertilizer': 'NPK 120:60:40 किग्रा/हेक्टेयर',
                    'yield_potential': '4-6 टन/हेक्टेयर उपज क्षमता',
                    'irrigation_schedule': 'पहली सिंचाई बुआई के 20-25 दिन बाद, दूसरी गोदनी पर (45-50 दिन), तीसरी फूट आने पर (70-75 दिन), चौथी दाना भरने पर (100-110 दिन)',
                    'irrigation_method': 'खेतों या स्प्रिंकलर सिंचाई अनुशंसित',
                    'water_critical_stages': 'क्राउन जड़ शुरुआत, गोदनी, फूट आना, दाना भरना'
                }
            },
            'rice': {
                'english': {
                    'sowing_season': 'Kharif (June-July)',
                    'soil_requirement': 'Clayey or loamy soil, pH 5.5-7.0',
                    'water_requirement': '1500-2000mm during growing season',
                    'fertilizer': 'NPK 100:60:40 kg/ha',
                    'yield_potential': '5-8 tonnes/hectare',
                    'irrigation_schedule': 'Maintain 5-10cm water throughout growing season, drain before harvest',
                    'irrigation_method': 'Flooding method - maintain continuous water layer',
                    'water_critical_stages': 'Tillering, panicle initiation, flowering, grain filling'
                },
                'hindi': {
                    'sowing_season': 'खरीफ (जून-जुलाई)',
                    'soil_requirement': 'चिकनी या दोमट मिट्टी, pH 5.5-7.0',
                    'water_requirement': 'वृद्धि के मौसम में 1500-2000mm पानी',
                    'fertilizer': 'NPK 100:60:40 किग्रा/हेक्टेयर',
                    'yield_potential': '5-8 टन/हेक्टेयर उपज क्षमता',
                    'irrigation_schedule': 'पूरे वृद्धि काल में 5-10cm पानी बनाए रखें, कटाई से पहले निकालें',
                    'irrigation_method': 'प्लावन विधि - लगातार पानी की परत बनाए रखें',
                    'water_critical_stages': 'गोदनी, पैनिकल शुरुआत, फूट आना, दाना भरना'
                }
            },
            'cotton': {
                'english': {
                    'sowing_season': 'Kharif (April-June)',
                    'soil_requirement': 'Well-drained black or loamy soil, pH 6.0-8.0',
                    'water_requirement': '700-1000mm during growing season',
                    'fertilizer': 'NPK 120:60:60 kg/ha',
                    'yield_potential': '2-3 tonnes/hectare',
                    'irrigation_schedule': 'First irrigation 40-45 days after sowing, then at 15-20 day intervals',
                    'irrigation_method': 'Furrow irrigation recommended, avoid overhead irrigation',
                    'water_critical_stages': 'Flowering, boll development, boll opening'
                },
                'hindi': {
                    'sowing_season': 'खरीफ (अप्रैल-जून)',
                    'soil_requirement': 'अच्छी तरह से निकास वाली काली या दोमट मिट्टी, pH 6.0-8.0',
                    'water_requirement': 'वृद्धि के मौसम में 700-1000mm पानी',
                    'fertilizer': 'NPK 120:60:60 किग्रा/हेक्टेयर',
                    'yield_potential': '2-3 टन/हेक्टेयर उपज क्षमता',
                    'irrigation_schedule': 'पहली सिंचाई बुआई के 40-45 दिन बाद, फिर 15-20 दिन के अंतराल पर',
                    'irrigation_method': 'खेतों सिंचाई अनुशंसित, ओवरहेड सिंचाई से बचें',
                    'water_critical_stages': 'फूट आना, गोला विकास, गोला खुलना'
                }
            }
        }
        
        crop = crop_database.get(crop_name.lower())
        if crop:
            return crop.get(language, crop['english'])
        return None
    
    def generate_response(self, user_message, conversation_context=None):
        """Generate AI response using Gemini API"""
        if not self.model:
            return self._generate_fallback_response(user_message)
        
        try:
            # Detect language
            language = self.detect_language(user_message)
            
            # Create context-aware prompt
            prompt = self.create_context_prompt(user_message, language)
            
            # Generate response using Gemini
            response = self.model.generate_content(prompt)
            
            # Process and clean the response
            ai_response = response.text
            
            # Ensure response is in the correct language
            if language == 'hindi' and self.detect_language(ai_response) != 'hindi':
                # If Gemini didn't respond in Hindi, add a note
                ai_response = f"{ai_response}\n\n(नोट: कृपया हिंदी में प्रश्न पूछें ताकि मैं हिंदी में उत्तर दे सकूं)"
            
            # Store conversation history
            self.conversation_history.append({
                'timestamp': datetime.now().isoformat(),
                'user_message': user_message,
                'ai_response': ai_response,
                'language': language
            })
            
            return {
                'response': ai_response,
                'language': language,
                'confidence': 0.9,
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            print(f"Error generating AI response: {e}")
            return self._generate_fallback_response(user_message)
    
    def _generate_fallback_response(self, user_message):
        """Generate fallback response when AI is not available"""
        language = self.detect_language(user_message)
        
        if language == 'hindi':
            responses = [
                "माफ़ कीजिए, मैं आपके प्रश्न का उत्तर अभी नहीं दे सकता। कृपया बाद में पूछें।",
                "मैं आपकी सहायता करने के लिए यहां हूं, लेकिन कृपया सरल भाषा में प्रश्न पूछें।",
                "कृपया अपने प्रश्न को फिर से स्पष्ट रूप से बताएं ताकि मैं बेहतर सहायता कर सकूं।"
            ]
        else:
            responses = [
                "I'm here to help with your farming questions. Please ask in simple language.",
                "I apologize, but I'm unable to process your request right now. Please try again.",
                "Please provide more details about your farming issue so I can assist you better."
            ]
        
        import random
        return {
            'response': random.choice(responses),
            'language': language,
            'confidence': 0.5,
            'timestamp': datetime.now().isoformat(),
            'fallback': True
        }
    
    def get_conversation_history(self, limit=10):
        """Get recent conversation history"""
        return self.conversation_history[-limit:] if self.conversation_history else []
    
    def clear_conversation_history(self):
        """Clear conversation history"""
        self.conversation_history = []
        return "Conversation history cleared successfully"
    
    def process_voice_input(self, audio_data):
        """Process voice input and convert to text"""
        # This would integrate with speech-to-text API
        # For now, return placeholder
        return {
            'text': 'Voice input processed',
            'confidence': 0.8,
            'language': 'hindi'  # Assume Hindi for voice input
        }