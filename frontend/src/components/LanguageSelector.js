import React, { useState, useEffect } from 'react';
import { IconButton, Menu, MenuItem, Typography, Tooltip } from '@mui/material';
import LanguageIcon from '@mui/icons-material/Language';
import { useTranslation } from 'react-i18next';

// Language options - only English, Hindi, and Marathi as specified
const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिंदी' },
  { code: 'mr', name: 'मराठी' }
];

const LanguageSelector = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const { i18n, t } = useTranslation();
  const [currentLang, setCurrentLang] = useState(i18n.language || 'en');

  // Initialize language on component mount
  useEffect(() => {
    // Force reload translations when component mounts
    i18n.changeLanguage(currentLang);
    document.documentElement.lang = currentLang;
  }, [currentLang, i18n]);

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLanguageChange = (langCode) => {
    console.log(`Changing language to: ${langCode}`);
    i18n.changeLanguage(langCode);
    setCurrentLang(langCode);
    document.documentElement.lang = langCode;
    handleCloseMenu();
    
    // Force a re-render of components by triggering a small DOM update
    const event = new Event('languageChanged');
    window.dispatchEvent(event);
  };

  return (
    <>
      <Tooltip title={t("Change language")}>
        <IconButton onClick={handleOpenMenu} sx={{ p: 0 }}>
          <LanguageIcon sx={{ color: 'white' }} />
        </IconButton>
      </Tooltip>
      <Menu
        sx={{ mt: '45px' }}
        id="menu-language"
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
      >
        {languages.map((language) => (
          <MenuItem 
            key={language.code} 
            onClick={() => handleLanguageChange(language.code)}
            selected={currentLang === language.code}
          >
            <Typography textAlign="center">{language.name}</Typography>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default LanguageSelector;