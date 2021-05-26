import React,{useEffect} from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/Login/LoginScreen';
import RegistrationScreen from '../screens/Registration/RegistrationScreen';
import ForgotPasswordScreen from '../screens/ForgotPassword/ForgotPasswordScreen'
import { LockOrientationToPortrait } from '../screens/ScreenOrientations';
import RegisterPatientProfile from '../screens/Registration/RegisterPatientProfile';
import RegisterProviderProfile from '../screens/Registration/RegisterProviderProfile';
import { HeaderBackButton } from '@react-navigation/stack';


const Stack = createStackNavigator();

export default function MainNavigation(props) {

  
    useEffect(()=>{
      LockOrientationToPortrait()
    },[props.navigation])
    return (
       <Stack.Navigator headerMode='none'>
            <Stack.Screen name="LoginScreen" component={LoginScreen}  />
          <Stack.Screen name="RegistrationScreen" component={RegistrationScreen} options={{
            title: 'My home',
            headerStyle: {
              backgroundColor: '#f4511e',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}/>
          <Stack.Screen name="RegisterationProviderProfileScreen" component={RegisterProviderProfile}  />
          <Stack.Screen name="RegisterationPatientProfileScreen" component={RegisterPatientProfile}  />
          <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen}  />
            
      </Stack.Navigator>
    )
}

