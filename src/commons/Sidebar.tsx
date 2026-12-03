import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import PeopleIcon from '@mui/icons-material/People';
import CategoryIcon from '@mui/icons-material/Category';
import { Box, Divider, IconButton, List, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Toolbar } from '@mui/material';
import { NavLink, useNavigate } from 'react-router-dom';
import RoutePath from '../constants/RoutePath';

const menuSections = [
  {
    title: 'Master',
    items: [
      { label: 'Category', path: RoutePath.CATEGORY, icon: <CategoryIcon /> },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'User', path: RoutePath.USER, icon: <PeopleIcon /> },
    ],
  },
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('displayName');
    navigate(RoutePath.LOGIN);
  };

  return (
    <Box
      sx={{
        width: '20%',
        height: '100vh',
        bgcolor: 'var(--color-primary)',
        color: 'var(--color-white)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Toolbar />
      <List
        sx={{
          flex: 1,
          overflow: 'auto',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--color-secondary) transparent',
          '&::-webkit-scrollbar': { width: 8 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: 'var(--color-secondary)',
            borderRadius: 4,
            border: '2px solid var(--color-primary)',
          },
          '&::-webkit-scrollbar-thumb:hover': { bgcolor: 'var(--color-neutral-muted)' },
        }}
        subheader={<li />}
      >
        {menuSections.map((section) => (
          <li key={section.title}>
            <ul style={{ padding: 0, margin: 0 }}>
              <ListSubheader
                sx={{
                  bgcolor: 'var(--color-primary)',
                  color: 'var(--color-secondary)',
                  fontWeight: 'bold',
                  lineHeight: '40px',
                }}
              >
                {section.title}
              </ListSubheader>
              {section.items.map((item) => (
                <ListItemButton
                  key={item.path}
                  component={NavLink}
                  to={item.path}
                  sx={{
                    '&.active': { bgcolor: 'var(--color-primary-hover)' },
                    '&:hover': { bgcolor: 'var(--color-primary-hover)' },
                  }}
                >
                  <ListItemIcon sx={{ color: 'var(--color-secondary)' }}>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              ))}
            </ul>
          </li>
        ))}
      </List>
      <Divider sx={{ borderColor: 'var(--color-primary-hover)' }} />
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', gap: 2 }}>
        <IconButton sx={{ color: 'var(--color-secondary)' }}>
          <SettingsIcon />
        </IconButton>
        <IconButton onClick={handleLogout} sx={{ color: 'var(--color-secondary)' }}>
          <LogoutIcon />
        </IconButton>
      </Box>
    </Box>
  );
}

export default Sidebar;
