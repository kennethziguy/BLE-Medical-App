import React,{useState,useEffect} from 'react';
import { View, Text } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import DashboardNavigations from './DashboardNavigations';
import DevicesScreen from '../screens/Devices/DevicesScreen';
import PatientDashboardSettingsScreen from '../screens/DashboardSettings/PatientDashboardSettingsScreen'
import PatientProfileScreen from "../screens/ProfileScreens/PatientProfileScreen"
import ForgotPasswordScreen from '../screens/ForgotPassword/ForgotPasswordScreen'
import ECGScreen from "../screens/ECGScreen/ECGScreen"
import {has_data_upload_ceased_due_internet, set_selected_provider, set_selected_provider_img, store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {connect} from 'react-redux'
import ProviderDashboardScreen from "../screens/ProviderDashboard/ProviderDashboardScreen"
import ProviderProfileScreen from "../screens/ProfileScreens/ProviderProfileScreen"
import {MainUserManagement} from '../model/UserManagement/MainUserManagement'
import {updateUserSettings} from '../redux/actions/UserDataStorageActions/actions'
import {setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import { LockOrientationToPortrait } from '../screens/ScreenOrientations';
import QRCodeGeneratorScreen from '../screens/QRCode/QRCodeGeneratorScreen';
import BiometricsScreen from '../screens/Biometrics/BiometricsScreen';
import PatientBiometricsScreen from '../screens/Biometrics/PatientBiometricsScreen';
import ChooseProviderScreen from '../screens/ChooseProvider/ChooseProviderScreen';
import ProviderServiceRequestScreen from '../screens/RequestScreens/ProviderServiceRequestScreen';
import PatientECGHistory from '../screens/PatientECGHistory/PatientECGHistory'
import {  update_auth_state } from '../redux/actions/AuthActions/authActions';
import { download_patient_provider_profile_img, get_patient_provider_profile } from '../apis/centrePatient/CentrePatient';
import EmergencyInformationScreen from "../screens/ProfileScreens/EmergencyInformationScreen";
import FailedDataUploadScreen from '../screens/FailedDataUploadScreen/FailedDataUploadScreen';
import AddAreaOfService from '../screens/AddAreaOfService';
import ProviderStreamingScreen from '../screens/ProviderStreaming/ProviderStreamingScreen';
import SavedFileScreen from '../screens/SavedFile/SavedFileScreen';
import { FirebasePushNotificationSingleton } from '../model/Notifications/FirebasePushNotifications';
import ViewDataSnapshotsScreen from '../screens/ViewDataSnapshots/ViewDataSnapshotsScreen';
import reactotron from 'reactotron-react-native';
import { store } from '../redux';
import MyPatientProfileScreen from '../screens/Provider/PatientProfile/Profile';
import MyPatientAnomaliesScreen from '../screens/Provider/PatientProfile/PatientAnomalies';
import MyPatientTrendsScreen from '../screens/Provider/PatientProfile/PatientTrends';
import FocusAnomalyScreen from '../screens/Provider/PatientProfile/FocusAnomalyScreen';
import EditNotes from '../screens/Provider/PatientProfile/PatientAnomalies/components/AnomaliesListItem/components/EditNotes';
import FilterLabeledData from '../screens/Provider/PatientProfile/PatientAnomalies/components/Filter';
import ProviderSendSmsScreen from '../screens/ProviderSendSms';
import UnreadNotificationsScreen from '../screens/UnreadNotifications';
import ProviderPatientDashboard from '../screens/Provider/PatientProfile/ProviderPatientDashboard';


const Stack = createStackNavigator();

 function MainNavigation(props) {

  const userManager = new MainUserManagement(props.userProfile)
  const userType = userManager.getUserType();

 

  useEffect(() => {
    LockOrientationToPortrait();

    if(userManager.getUserType() === "Patient"){
     get_patient_provider_profile(props.token).then((provider)=>{
      set_selected_provider(provider)
      return download_patient_provider_profile_img(props.token).then((providerImg)=>{
        set_selected_provider_img(providerImg)
      })
     })
    }

  }, []);

  useEffect( ()=>{
     FirebasePushNotificationSingleton.checkNotificationPermission()
     const unsubscribe = FirebasePushNotificationSingleton.listenForegroundNotifications()
   
  
     return ()=>unsubscribe() 
  },[])
  function ProviderScreens(){
    useEffect(()=>{
      LockOrientationToPortrait();

    },[])
    return (
      <Stack.Navigator headerMode="none" initialRouteName="ProviderDashboardScreen">
          <Stack.Screen name="ProviderDashboardScreen"  component={ProviderDashboardScreen} />
          <Stack.Screen name="ProviderProfileScreen" component={ProviderProfileScreen} />
          <Stack.Screen name="DashboardScreens" component={DashboardNavigations} />  
          <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />
          <Stack.Screen name="ECGScreen" component={ECGScreen} />  
          <Stack.Screen name="QRCodeGeneratorScreen" component={QRCodeGeneratorScreen} />  
          <Stack.Screen name="BiometricsScreen" component={BiometricsScreen} />   
          <Stack.Screen name="ProviderServiceRequestScreen" component={ProviderServiceRequestScreen} />  
          <Stack.Screen name="AddAreaOfServiceScreen" component={AddAreaOfService} options={{title:'',headerRight:true,headerStyle:{backgroundColor:"rgba(0,0,0,0)"}}}/>     
          <Stack.Screen name="ProviderStreamingScreen" component={ProviderStreamingScreen} />
          <Stack.Screen name="MyPatientProfileScreen" component={MyPatientProfileScreen} />        
          <Stack.Screen name="MyPatientAnomaliesScreen" component={MyPatientAnomaliesScreen} />         
          <Stack.Screen name="MyPatientTrendsScreen" component={MyPatientTrendsScreen} />     
          <Stack.Screen name="FocusAnomalyScreen" component={FocusAnomalyScreen} />         
          <Stack.Screen name="EditNotesScreen" component={EditNotes} />         
          <Stack.Screen name="FilterAnomalyListScreen" component={FilterLabeledData} />         
          <Stack.Screen name="ProviderSendSmsScreen" component={ProviderSendSmsScreen} />      
          <Stack.Screen name="UnreadNotificationsScreen" component={UnreadNotificationsScreen} />       
          <Stack.Screen name="ProviderPatientDashboardScreen" component={ProviderPatientDashboard} />         
  
   

 
      </Stack.Navigator>
    )
  }

  function PatientScreens(){
    useEffect(()=>{
      LockOrientationToPortrait();

    },[])
    
    return(
        <Stack.Navigator headerMode="none"  >
            {props.dataUploadCeased === true?<Stack.Screen name="FailedDataUploadScreen" component={FailedDataUploadScreen}/>:<Stack.Screen name="DashboardScreens" component={DashboardNavigations}/>}
             <Stack.Screen name="DevicesScreen" component={DevicesScreen} />
             <Stack.Screen name="PatientProfileScreen" component={PatientProfileScreen} />                  
             <Stack.Screen name="PatientDashboardSettingsScreen" component={PatientDashboardSettingsScreen} />
             <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />
             <Stack.Screen name="ECGScreen" component={ECGScreen} /> 
             <Stack.Screen name="ChooseProviderScreen" component={ChooseProviderScreen} />
             <Stack.Screen name="PatientBiometricsScreen" component={PatientBiometricsScreen} /> 
             <Stack.Screen name="PatientECGHistory" component={PatientECGHistory} /> 
             <Stack.Screen name="EmergencyInformationScreen" component={EmergencyInformationScreen} />  
             <Stack.Screen name="SavedFileScreen" component={SavedFileScreen} />  
             <Stack.Screen name="ViewDataSnapshotsScreen" component={ViewDataSnapshotsScreen} /> 
             <Stack.Screen name="MyPatientAnomaliesScreen" component={MyPatientAnomaliesScreen} />  
             <Stack.Screen name="FocusAnomalyScreen" component={FocusAnomalyScreen} />         
             <Stack.Screen name="EditNotesScreen" component={EditNotes} />         
             <Stack.Screen name="FilterAnomalyListScreen" component={FilterLabeledData} />         
             <Stack.Screen name="UnreadNotificationsScreen" component={UnreadNotificationsScreen} />         


        </Stack.Navigator>
    )
  }

  
    return userType === "Provider"?<ProviderScreens/>:<PatientScreens/>
    
    
}

const mapStateToProps  = state =>({
  userProfile:state.userDataStorageObject.userProfile,
  userSettings :state.userDataStorageObject.userSettings,
  token: state.authRespObject.token,
  dataUploadCeased:state.userDataStorageObject.dataUploadCeased

})
export default connect(mapStateToProps,{
  store_user_information,
  updateUserSettings,
  setConnectedDevice,
  update_auth_state,
  has_data_upload_ceased_due_internet
})(MainNavigation)