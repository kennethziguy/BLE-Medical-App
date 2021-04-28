import React,{useState,useEffect} from 'react';
import { View, Text } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import DashboardNavigations from './DashboardNavigations';
import DevicesScreen from '../screens/Devices/DevicesScreen';
import PatientDashboardSettingsScreen from '../screens/DashboardSettings/PatientDashboardSettingsScreen'
import PatientProfileScreen from "../screens/ProfileScreens/PatientProfileScreen"
import ForgotPasswordScreen from '../screens/ForgotPassword/ForgotPasswordScreen'
import ECGScreen from "../screens/ECGScreen/ECGScreen"
import {store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {connect} from 'react-redux'
import ProviderDashboardScreen from "../screens/ProviderDashboard/ProviderDashboardScreen"
import ProviderProfileScreen from "../screens/ProfileScreens/ProviderProfileScreen"
import {MainUserManagement} from '../model/UserManagement/MainUserManagement'
import {updateUserSettings} from '../redux/actions/UserDataStorageActions/actions'
import {setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import { LockOrientationInPortrait, LockOrientationToPortrait } from '../screens/ScreenOrientations';
import QRCodeGeneratorScreen from '../screens/QRCode/QRCodeGeneratorScreen';
import BiometricsScreen from '../screens/Biometrics/BiometricsScreen';
import PatientBiometricsScreen from '../screens/Biometrics/PatientBiometricsScreen';
import ChooseProviderScreen from '../screens/ChooseProvider/ChooseProviderScreen';
import ProviderServiceRequestScreen from '../screens/RequestScreens/ProviderServiceRequestScreen';
import PatientHistoryScreen from '../screens/PatientECGHistory/PatientECGHistory'
const Stack = createStackNavigator();

 function MainNavigation(props) {
  const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
  const [isProvider,setIsProvider] = useState(userManager.getUserType() === "Provider" ? true:false)
  const [isPatient,setIsPatient] = useState(userManager.getUserType() === "Patient" ? true:false)


  useEffect(() => {
    LockOrientationToPortrait()   
  }, [props.navigation]);

  
    return (
       <Stack.Navigator headerMode='none' >
         
           {
             isProvider === true?
             <>
              <Stack.Screen name="ProviderDashboardScreen"  component={ProviderDashboardScreen} />
              <Stack.Screen name="ProviderProfileScreen" component={ProviderProfileScreen} />
              <Stack.Screen name="DashboardScreens" component={DashboardNavigations} />  
              <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />
              <Stack.Screen name="ECGScreen" component={ECGScreen} />  
              <Stack.Screen name="QRCodeGeneratorScreen" component={QRCodeGeneratorScreen} />  
              <Stack.Screen name="BiometricsScreen" component={BiometricsScreen} />   
              <Stack.Screen name="ProviderServiceRequestScreen" component={ProviderServiceRequestScreen} />   
             </>
             :<>
             <Stack.Screen name="DashboardScreens" component={DashboardNavigations} initialParams={props.connectedDevice}/>
             <Stack.Screen name="DevicesScreen" component={DevicesScreen} />
             <Stack.Screen name="PatientProfileScreen" component={PatientProfileScreen} />                  
             <Stack.Screen name="PatientDashboardSettingsScreen" component={PatientDashboardSettingsScreen} />
             <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />
             <Stack.Screen name="ECGScreen" component={ECGScreen} /> 
             <Stack.Screen name="ChooseProviderScreen" component={ChooseProviderScreen} />
             <Stack.Screen name="PatientBiometricsScreen" component={PatientBiometricsScreen} /> 
             <Stack.Screen name="PatientHistoryScreen" component={PatientHistoryScreen} /> 
            </>
           }
      </Stack.Navigator>
    )
}

const mapStateToProps  = state =>({
  userProfile:state.userDataStorageObject.userProfile,
  userSettings :state.userDataStorageObject.userSettings,
  connectedDevice: state.devicesObject.connectedDevice,

})
export default connect(mapStateToProps,{
  store_user_information,
  updateUserSettings,
  setConnectedDevice
})(MainNavigation)