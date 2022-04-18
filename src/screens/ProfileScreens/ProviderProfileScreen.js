import React,{useState,useEffect} from 'react'
import { View, Text,ListItem,ScrollView,TouchableOpacity,FlatList,SafeAreaView } from 'react-native'
import {Divider,Avatar,Input,Button,ButtonGroup,Icon} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {store_user_information,store_profile_picture} from '../../redux/actions/UserDataStorageActions/actions';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {update_user_profile, upload_profile_img} from '../../apis/userprofile/Profile'
import * as ImagePicker from 'expo-image-picker';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {AreaOfService} from '../../model/Utils/AreaOfService'
import {
    Dropdown,
  } from 'sharingan-rn-modal-dropdown';
import { add_area_of_service,list_area_of_service, remove_area_of_service } from '../../apis/centreProvider/CentreProvider';
import { Chip } from 'react-native-paper';
import { scale } from 'react-native-size-matters';
import CentreAIBack from '../../components/CentreAIBack';
import { LinearGradient } from 'expo-linear-gradient';
import { ProviderAreaOfService } from '../AddAreaOfService/containers/addAreaOfService';
import { store } from '../../redux';
import AddLocationIcon from '../../assets/icons/Location'

function ProviderProfileScreen(props) {
    const userManager = new MainUserManagement(props.userProfile)

    const [firstname,setFirstName] = useState(userManager.getSignedUser_firstName());
    const [lastname,setLastName] = useState(userManager.getSignedUser_last_name());
    const [country,setCountry] = useState(getAreaOfServiceCountry());
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)
    const [isLoading,setIsLoading] = useState(false)
    const [navigation,setNavigation] = useState(props.navigation)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
   
    
    //Variable
    useEffect(()=>{
        const countryName = ()=>{
            const recentCountry = store.getState().userDataStorageObject.userProfile.areaOfServices;
            const value = typeof recentCountry[0] === 'string'? AreaOfService[recentCountry[0]]:''
            setCountry(value)

        }
       const unsubscribeListener =  store.subscribe(countryName)
        const value = getAreaOfServiceCountry();
        setCountry(value)

        return ()=>unsubscribeListener()
    },[props.userProfile])    

   
    //Methods
    function getAreaOfServiceCountry(){
        const value = ProviderAreaOfService.providerHasAreaOfServices() === true?ProviderAreaOfService.getAreaOfServicesByValues()[0]:'';
       
        if(value.length === 0){
            ProviderAreaOfService.addFirstAreaOfService(userManager.getSignedUser_country(),userManager.getSignedUser_zip_code(),props.token)

        }
        return value
    }

    let openImagePickerAsync = async () => {
        let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
        if (permissionResult.granted === false) {
          console.log("Permission to access camera roll is required!");
        //   alert("Permission to access camera roll is required!")
          alert('Reactivate photo library permission in your phone settings to upload a new profile picture')
          return;
        }
    
        let pickerResult = await ImagePicker.launchImageLibraryAsync({base64:true,quality:0.4});
        if(pickerResult.base64 !== undefined)
            setProfilePicture(pickerResult.base64)
      }
    

      
    
      function AddLocationFab(){
        return(
  
          <View style={{justifyContent:'center',position:'absolute',top:'90%',marginLeft:scale(5),backgroundColor:'#FF5D5C',width:scale(50),height:scale(50),borderRadius:scale(50)}}>
          <TouchableOpacity  onPress={()=>props.navigation.navigate("AddAreaOfServiceScreen")}>
            <AddLocationIcon  height={scale(20)} width={scale(20)} fill='white' style={{alignSelf:'center'}}/>
          </TouchableOpacity>
         </View>
        )
      }

    


    return (
        <View style={{flex:1,backgroundColor:"#000000"}}> 
            <SafeAreaView style={{flex:1}}>
            <View style={{flex:3}}>
            <CentreAIBack navigation ={props.navigation}/>
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
                <View style={{backgroundColor:"#43464B",margin:scale(20)}}>
                   
                        <Avatar
                            rounded
                            source={profilePicture === undefined || profilePicture.length === 0 ?require("../../assets/icons/doctor.png"):{uri:"data:image/png;base64," + profilePicture}}
                            containerStyle={{alignSelf:"center",marginTop:scale(20)}}
                            size={scale(50)}
                            onPress={()=>openImagePickerAsync()}
                            />
           
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:scale(18),marginTop:scale(10)}}>{`${firstname} ${lastname}`}</Text>
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:scale(18),marginTop:scale(2)}}>{userManager.getUserType()}</Text>
                    <View style={{flex:1}}>
                    <Input
                        value={firstname}
                        placeholder={"First Name"} 
                        inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                        containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10),marginTop:scale(10)}}
                        inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                        onChangeText={(text)=>{
                            setFirstName(text)
                        }}
                    />
                    <Input
                    value={lastname}
                    placeholder={"Last Name"} 
                    inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                    containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10)}}
                    inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                    onChangeText={(text)=>{
                        setLastName(text)
                    }}
                    />
                  <View style={{flexDirection:"row",justifyContent:"flex-start"}}>
                     <Text style={{fontSize:scale(16),color:"white",padding:scale(10),paddingRight:scale(2)}}>Area Of Service</Text>
                        
                  </View>
                   
                  <Input
                        value = {country}
                        placeholder={"Country"} 
                        inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                        containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(5)}}
                        inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                        editable={false}
                        
                    />
                   {/* <Input
                        value = {zipCode}
                        placeholder={"Zip Code"} 
                        inputStyle={{color:"black",height:scale(42),fontSize:scale(16)}}
                        containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginBottom:scale(-10)}}
                        inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                        editable={false}
                    /> */}
                  
                     
                    </View>
                </View>


            </ScrollView>
            </View>
           <View style={{flex:1,marginTop:scale(7)}}>
                <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:scale(300), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                        shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                        title="Save"
                        titleStyle={{color:"black",fontSize:scale(16)}}
                        loading={isLoading}
                        onPress={()=>{
                                if(firstname !== null && firstname !== undefined &&
                                    lastname !== null && lastname !== undefined
                                && firstname.length > 0 && lastname.length > 0 )
                                 {
                                    const updatedUserProfile = props.userProfile;
                        updatedUserProfile['first_name'] = firstname;
                        updatedUserProfile['last_name'] = lastname;
                    
                            update_user_profile(updatedUserProfile,props.token).then(()=>{
                            return  upload_profile_img(props.token,profilePicture)
                            }).then(()=>{
                                store_user_information(updatedUserProfile)
                                store_profile_picture(profilePicture)
                            }).catch(()=>{
                                setIsLoading(false)
                            }).finally(()=>{
                                navigation.navigate("ProviderDashboardScreen")
                            })
                                                setIsLoading(true)
                        }
                            
                        }}/>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#E5E1E6",width:scale(300), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                        shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center",marginTop:scale(10)}}
                        title="Reset Password"
                        titleStyle={{color:"black",fontSize:scale(16)}}
                        onPress={()=>props.navigation.navigate("ForgotPasswordScreen")}/>
                  
                    
           </View>
         
            <NoInternetModal visible={props.hasInternet}/> 
            <AddLocationFab/>

            </SafeAreaView>
        </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    userSettings:state.userDataStorageObject.userSettings,
    token: state.authRespObject.token,
    profilePicture: state.userDataStorageObject.profilePicture,
    hasInternet: state.appStateObject.hasInternet
})
export default connect(mapStateToProps,{
    store_user_information,
    update_auth_state,
    update_internet_state
})(ProviderProfileScreen)