import React,{useState,useEffect} from 'react';
import { View, Text } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import DashboardNavigations from './DashboardNavigations';
import DevicesScreen from '../screens/Devices/DevicesScreen';
import PatientDashboardSettingsScreen from '../screens/DashboardSettings/PatientDashboardSettingsScreen'
import PatientProfileScreen from "../screens/ProfileScreens/PatientProfileScreen"
import ForgotPasswordScreen from '../screens/ForgotPassword/ForgotPasswordScreen'
import ECGScreen from "../screens/ECGScreen/ECGScreen"
import {set_selected_provider, set_selected_provider_img, store_user_information} from '../redux/actions/UserDataStorageActions/actions'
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
import { has_updated_profile_a_registration, update_auth_state } from '../redux/actions/AuthActions/authActions';
import {  upload_profile_img } from '../apis/userprofile/Profile';
import { add_area_of_service } from '../apis/centreProvider/CentreProvider';
import { download_patient_provider_profile_img, get_patient_provider_profile } from '../apis/centrePatient/CentrePatient';
import EmergencyInformationScreen from "../screens/ProfileScreens/EmergencyInformationScreen";

const Stack = createStackNavigator();

 function MainNavigation(props) {
  const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
  const [isProvider,setIsProvider] = useState(userManager.getUserType() === "Provider" ? true:false)
  const [isPatient,setIsPatient] = useState(userManager.getUserType() === "Patient" ? true:false)


  useEffect(() => {
    LockOrientationToPortrait();
    
    if(userManager.getUserType() === "Patient"){
     get_patient_provider_profile(props.token).then((provider)=>{
      console.log("<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<provider  Information>>>>>>>>>>>>>>>>>>>>>>>>>>>>>",provider)
      set_selected_provider(provider)
      return download_patient_provider_profile_img(props.token).then((providerImg)=>{
        set_selected_provider_img(providerImg)
      })
     })
    }
    

    if(props.hasUpdatedUserCloudProfile === false && isPatient === true){
      console.log("has_updated_profile_a_registration")
      upload_profile_img(props.token,props.profilePicture).then().catch()
      has_updated_profile_a_registration(true)
    
    }else if(props.hasUpdatedUserCloudProfile === false && isProvider === true){
      add_area_of_service(props.token,userManager.getSignedUser_country(),userManager.getSignedUser_zip_code()).then(()=>{
       return upload_profile_img(props.token,props.profilePicture)
      }).then(()=>{
        has_updated_profile_a_registration(true)
      })
      console.log("has_updated_profile_a_registration")
    }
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
             <Stack.Screen name="EmergencyInformationScreen" component={EmergencyInformationScreen} />           
            </>
           }
      </Stack.Navigator>
    )
}

const mapStateToProps  = state =>({
  userProfile:state.userDataStorageObject.userProfile,
  userSettings :state.userDataStorageObject.userSettings,
  connectedDevice: state.devicesObject.connectedDevice,
  hasUpdatedUserCloudProfile:state.authRespObject.hasUpdatedUserCloudProfile,
  token: state.authRespObject.token,

})
export default connect(mapStateToProps,{
  store_user_information,
  updateUserSettings,
  setConnectedDevice,
  has_updated_profile_a_registration,
  update_auth_state
})(MainNavigation)