import React,{useState} from 'react'
import { View, Text,Image,ScrollView,TouchableOpacity } from 'react-native'
import {Divider,Avatar,Input,Button,ButtonGroup} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {store_user_information,store_profile_picture} from '../../redux/actions/UserDataStorageActions/actions';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {update_user_profile, upload_profile_img} from '../../apis/userprofile/Profile'
import CentreAI from '../../components/CentreAI';
import * as ImagePicker from 'expo-image-picker';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {AreaOfService} from '../../model/Utils/AreaOfService'
import {
    Dropdown,
  } from 'sharingan-rn-modal-dropdown';
import { add_area_of_service } from '../../apis/centreProvider/CentreProvider';


function ProviderProfileScreen(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [firstname,setFirstName] = useState(userManager.getSignedUser_firstName());
    const [lastname,setLastName] = useState(userManager.getSignedUser_last_name());
    const [zipCode,setZipCode] = useState(userManager.getSignedUser_zip_code());
    const [country,setCountry] = useState(userManager.getSignedUser_country());
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)
    const [isLoading,setIsLoading] = useState(false)
    const [navigation,setNavigation] = useState(props.navigation)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [dropdownData,setDropdownData] = useState(getDropdownData())

    //Variable
    const zipcodeRegex = /^[a-z0-9][a-z0-9\- ]{0,10}[a-z0-9]$/i;
    

    //Methods
    let openImagePickerAsync = async () => {
        let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
        if (permissionResult.granted === false) {
          console.log("Permission to access camera roll is required!");
          return;
        }
    
        let pickerResult = await ImagePicker.launchImageLibraryAsync({base64:true,quality:0.4});
        if(pickerResult.base64 !== undefined)
            setProfilePicture(pickerResult.base64)
      }
    

      if(isLoading === true  ){
         if(zipcodeRegex.test(zipCode) === false || zipCode.length === 0 || country.length === 0 ){
            setIsLoading(false)
            
        }else{
            const updatedUserProfile = props.userProfile;
            updatedUserProfile['first_name'] = firstname;
            updatedUserProfile['last_name'] = lastname;
            updatedUserProfile['zip_code'] = zipCode;
            updatedUserProfile['country'] = country;
          
        update_user_profile(updatedUserProfile,props.token).then(()=>{
           return  upload_profile_img(props.token,profilePicture)
        }).then(()=>{
           return  add_area_of_service(props.token,country,zipCode)
        }).then(()=>{
            store_user_information(updatedUserProfile)
            store_profile_picture(profilePicture)
            
            return null;
        }).then(()=>{
            
        }).catch(()=>{
            setIsLoading(false)
        }).finally(()=>{
            navigation.navigate("ProviderDashboardScreen")
        })
        }
      }
    
      function getDropdownData(){
        const countries = Object.values(AreaOfService);
        const countryCodes = Object.keys(AreaOfService);
          const result = [];
        for(let i = 0; i < countries.length; i++){
          result.push({
          value:countryCodes[i],
          label:countries[i]
          })
        }
        return result
    }
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}> 
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
            <View style={{flex:3}}>
            <CentreAI/>
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
                <View style={{backgroundColor:"#43464B",height:"100%",margin:20}}>
                   
                        <Avatar
                            rounded
                            source={profilePicture === undefined || profilePicture.length === 0 ?require("../../assets/icons/doctor.png"):{uri:"data:image/png;base64," + profilePicture}}
                            containerStyle={{alignSelf:"center",marginTop:20}}
                            size='large'
                            onPress={()=>openImagePickerAsync()}
                            />
           
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:10}}>{`${firstname} ${lastname}`}</Text>
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:2}}>{userManager.getUserType()}</Text>
                    <View style={{flex:1}}>
                    <Input
                        value={firstname}
                        placeholder={"First Name"} 
                        inputStyle={{color:"black",height:42}}
                        containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10,marginTop:10}}
                        inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                        onChangeText={(text)=>{
                            setFirstName(text)
                        }}
                    />
                    <Input
                    value={lastname}
                    placeholder={"Last Name"} 
                    inputStyle={{color:"black",height:42}}
                    containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    onChangeText={(text)=>{
                        setLastName(text)
                    }}
                    />
                   <Text style={{fontSize:18,color:"white",padding:10}}>Area of Service</Text>
                   <Input
                        value = {zipCode}
                        placeholder={"Zip Code"} 
                        inputStyle={{color:"black",height:42}}
                        containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                        inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                        onChangeText={(text)=>{
                                setZipCode(text)
                        }}
                        errorMessage={zipcodeRegex.test(zipCode) === true || zipCode.length === 0?'':"Invalid zip code"}
                        errorStyle={{fontSize:16,marginBottom:20}}
                    />
                  <Dropdown
                    label="Country"
                    data={dropdownData}
                    enableSearch
                    value={country}
                    onChange={(e)=>{
                        console.log("country selected",e)
                        setCountry(e)
                    }}
                    floating
                    animationIn='shake'
                    animationInTiming={1000}
                    rippleColor="#595959"
                    elevation={2}
                    showLoader={false}
                    textInputStyle={{height:42,paddingTop:1,paddingBottom:1,backgroundColor:"white",marginLeft:10,marginRight:10,borderRadius:7,marginTop:-10}}
                />
                     
                    
                        
                    </View>
                </View>
               

            </ScrollView>
            </View>
           <View style={{flex:1,marginTop:7}}>
                <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:2},
                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center"}}
                        title="Save"
                        titleStyle={{color:"black"}}
                        loading={isLoading}
                        onPress={()=>{
                            setIsLoading(true)
                            
                        }}/>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#E5E1E6",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:2},
                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center",marginTop:10}}
                        title="Reset Password"
                        titleStyle={{color:"black"}}
                        onPress={()=>props.navigation.navigate("ForgotPasswordScreen")}/>
                    
           </View>
            </ScrollView>
            <NoInternetModal visible={props.hasInternet}/> 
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