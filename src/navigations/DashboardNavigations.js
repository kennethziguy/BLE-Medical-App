import React,{useState} from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/Dashboard/DashboardScreen';
import CompanySignatureComponent from '../components/CompanySignatureComponent'
import TrendsScreen from '../screens/Trends/TrendsScreen';
import ECGScreen from '../screens/ECGScreen/ECGScreen'
import { View, Text, TouchableOpacity } from 'react-native';
import {connect} from 'react-redux'
import {  setConnectedDevice } from '../redux/actions/DeviceActions/actions'
import {store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {MainUserManagement} from '../model/UserManagement/MainUserManagement'
import { registerCustomIconType,Divider,Icon } from 'react-native-elements';
import Heartbottomnavigation from '../assets/icons/HeartbottomnavigationIcon'
import CompanyIcon from '../assets/icons/CompanyIcon';
import { BLELongBackgroundTask } from '../model/BLEUtils/BLELongBackgroundReading';
import { scale } from 'react-native-size-matters';

// MaterialCommunityIcons: chart-timeline-variant
function CustomButtonTab({ state, descriptors, navigation,connectedDevice,isPatient,isProvider,isDeviceConnected }) {
    registerCustomIconType
    const focusedOptions = descriptors[state.routes[state.index].key].options;
  
    if (focusedOptions.tabBarVisible === false) {
      return null;
    }
  
    return (
      <View style={{ flexDirection: 'row', }}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;
  
          const isFocused = state.index === index;
  
          const onPress = () => {
          if(isPatient === true){
            if((route.key.includes("ECG") && connectedDevice === null)  || (route.key.includes("ECG") && isDeviceConnected === false)){
              console.log("route.key",connectedDevice)
              navigation.navigate("DevicesScreen");

            }else if((route.key.includes("ECG") && isDeviceConnected === true)  || (route.key.includes("ECG") && connectedDevice !== null)){
              navigation.navigate("ECGScreen");
            }else{
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
    
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }
           
          }else if(isProvider === true){
            if((route.key.includes("ECG"))){
              navigation.navigate("ECGScreen");
            }else{
              navigation.navigate(route.name);
            }
           
          }

          }
            
  
          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };
  
           function getLogo(){ 
            if(label === "ECG")
              return require("../assets/icons/heartbottomnavigation.png")
            else if(label === "Dashboard")
               return require("../assets/icons/dashboardbottomnavigation.png")
             else if(label === "Trends") 
               return require("../assets/icons/trendsbottomnavigation.png")
            }
          return (
            <TouchableOpacity
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={{ flex: 1,backgroundColor:"#000000",paddingBottom:scale(9) }}
              key={index}
              activeOpacity={1}
              >
                {label === "ECG"?
                <Heartbottomnavigation width={scale(43)} height={scale(43)} fill={"white"} alignSelf="center"/>:
                label === "Dashboard"?<CompanyIcon width={scale(43)} height={scale(43)} fill={isFocused ? '#8DC9AA' : 'white'} alignSelf="center"/>:
                <Icon
                  name='timeline'
                  type='MaterialIcons'
                  color={isFocused ? '#8DC9AA' : 'white'}
                  size={scale(43)}
                />}
                  <Divider style={{height:2,marginLeft:scale(30),marginRight:scale(30),marginTop:scale(10),backgroundColor: isFocused ? '#8DC9AA' : 'white'}}/>
                  <Text style={{ color: isFocused ? '#8DC9AA' : 'white' ,fontSize:scale(16),textAlign:"center"}}>
                    {label}
                  </Text>
                
              
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }


 
const Tab = createBottomTabNavigator();

function DashboardNavigations(prop) {
  const [userManager,setUserManager] = useState(new MainUserManagement(prop.userProfile))

  console.log("DashboardNavigations: prop.deviceIsConnected",prop.isDeviceConnected)
    return (
    <Tab.Navigator  initialRouteName="Dashboard"
    tabBar={props =>{
      props["connectedDevice"] = prop.connectedDevice
      props["isPatient"] = userManager.getUserType() === "Patient" ? true : false;
      props["isProvider"] = userManager.getUserType() === "Provider" ? true : false;
      props["isDeviceConnected"] = prop.isDeviceConnected

      return <CustomButtonTab {...props}/>}
    }>
      <Tab.Screen name="ECG" component={ECGScreen} />
        <Tab.Screen name="Dashboard" component={DashboardScreen} initialParams={prop.connectedDevice}/>
        <Tab.Screen name="Trends" component={TrendsScreen} />
    </Tab.Navigator>
    )
}

const mapStateToProps  = state =>({
  connectedDevice: state.devicesObject.connectedDevice,
  userProfile:state.userDataStorageObject.userProfile,
  isDeviceConnected:state.devicesObject.isDeviceConnected,
})
export default connect(mapStateToProps,{setConnectedDevice,store_user_information,})(DashboardNavigations)