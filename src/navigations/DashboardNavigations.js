import React,{useState} from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/Dashboard/DashboardScreen';
import TrendsScreen from '../screens/Trends/TrendsScreen';
import ECGScreen from '../screens/ECGScreen/ECGScreen'
import { View, Text, TouchableOpacity } from 'react-native';
import {connect} from 'react-redux'
import { setConnectedDevice } from '../redux/actions/DeviceActions/actions'
import {store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {MainUserManagement} from '../model/UserManagement/MainUserManagement'

function CustomButtonTab({ state, descriptors, navigation,connectedDevice,isPatient }) {
    const focusedOptions = descriptors[state.routes[state.index].key].options;
  
    if (focusedOptions.tabBarVisible === false) {
      return null;
    }
  
    return (
      <View style={{ flexDirection: 'row' }}>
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
            console.log("route.key",route.key)
            if(route.key.includes("ECG") && connectedDevice === null && isPatient === true){
              console.log("route.key",connectedDevice)
              navigation.navigate("DevicesScreen");

            }else if((route.key.includes("ECG") && connectedDevice !== null  && isPatient === true) ||
                      (route.key.includes("ECG")  && isPatient === false)){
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
           
          };
  
          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };
  
          // function getLogo(){
          //   if(label === "ECG")
          //     return require("../assets/icons/ECG.png")
          //   else if(label === "Dashboard")
          //     return require("../assets/icons/Dashboard.png")
          //   else if(label === Trends) 
          //     return require("../assets/icons/Trends.png")
          // }
          return (
            <TouchableOpacity
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={{ flex: 1,height:20,margin:20,elevation:100, }}
              key={index}
            >
              <Text style={{ color: isFocused ? '#E9151C' : '#000000' ,fontSize:18}}>
                {label}
              </Text>
              {/* <Image source={getLogo()}/> */}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }


 
const Tab = createBottomTabNavigator();

function DashboardNavigations(prop) {
  const [userManager,setUserManager] = useState(new MainUserManagement(prop.userProfile))

    return (
    <Tab.Navigator  initialRouteName="Dashboard"
    tabBar={props =>{
      props["connectedDevice"] = prop.connectedDevice
      props["isPatient"] = userManager.getUserType() === "Patient" ? true : false;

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
  userProfile:state.userDataStorageObject.userProfile
})
export default connect(mapStateToProps,{setConnectedDevice,store_user_information})(DashboardNavigations)