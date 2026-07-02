import json
from googletrans import Translator

def translate_text(data, target_language):
    """
    Translate text content in the data structure to the target language
    
    Args:
        data (dict): Data structure containing text to translate
        target_language (str): Target language code (e.g., 'hi' for Hindi)
        
    Returns:
        dict: Translated data structure
    """
    translator = Translator()
    
    # Helper function to translate strings in nested dictionaries
    def translate_nested(obj):
        if isinstance(obj, str):
            # Only translate if string has alphabetic characters
            if any(c.isalpha() for c in obj):
                try:
                    return translator.translate(obj, dest=target_language).text
                except Exception as e:
                    print(f"Translation error: {e}")
                    return obj
            return obj
        elif isinstance(obj, dict):
            return {k: translate_nested(v) for k, v in obj.items()}
        elif isinstance(obj, list):
            return [translate_nested(item) for item in obj]
        else:
            return obj
    
    # Create a copy to avoid modifying the original
    translated_data = json.loads(json.dumps(data))
    
    # Translate only text fields, not numeric values or identifiers
    try:
        # Translate recommendations
        if 'recommendations' in translated_data:
            translated_data['recommendations'] = translate_nested(translated_data['recommendations'])
        
        # Don't translate prediction numbers, but translate any text descriptions
        if 'prediction' in translated_data and 'feature_importance' in translated_data['prediction']:
            # Keep feature names as is, they're identifiers
            pass
    except Exception as e:
        print(f"Error during translation: {e}")
    
    return translated_data