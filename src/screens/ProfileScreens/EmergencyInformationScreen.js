import React,{useState,useEffect} from 'react'
import { View, Text,ListItem,ScrollView,TouchableOpacity,KeyboardAvoidingView } from 'react-native'
import {Divider,Avatar,Input,Button,ButtonGroup,Icon} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {store_user_information,store_profile_picture} from '../../redux/actions/UserDataStorageActions/actions';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {update_user_profile, upload_profile_img} from '../../apis/userprofile/Profile'
import CentreAI from '../../components/CentreAI';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {
    Dropdown,
  } from 'sharingan-rn-modal-dropdown';
import { scale } from 'react-native-size-matters';
import {validateEmail} from '../../model/Utils/validators'


function EmergencyInformationScreen(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [name,setName] = useState(userManager.getEmgergencyName());
    const [email,setEmail] = useState(userManager.getEmergencyEmail());
    const [phone,setPhoneNumber] = useState(userManager.getEmergencyPhoneNumber());
    const [role,setRole] = useState(userManager.getEmergencyRole());
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)
    const [isLoading,setIsLoading] = useState(false)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [dropdownData,setDropdownData] = useState(getDropdownData())
    const [firstname,setFirstName] = useState(userManager.getSignedUser_firstName());
    const [lastname,setLastName] = useState(userManager.getSignedUser_last_name());
   
    
    //Variable
    const zipcodeRegex = /^[a-z0-9][a-z0-9\- ]{0,10}[a-z0-9]$/i;
    

    

      
    
      function getDropdownData(){
        const role = ["Patient","Provider"]
        const roleCode = ["Patient","Provider"]
          const result = [];
        for(let i = 0; i < role.length; i++){
          result.push({
          value:roleCode[i],
          label:role[i]
          })
        }
        return result
    }

    

    //Component
   

 
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}> 
            <View style={{flex:3}}>
            <CentreAI/>
                <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} > 
                <KeyboardAvoidingView enabled={true} behavior="position">

                <View style={{backgroundColor:"#43464B",margin:20}}>
                <Text style={{alignSelf:"center",color:"white",fontSize:24,marginTop:10}}>Emergency Information</Text>
                        <Avatar
                            rounded
                            source={profilePicture === undefined || profilePicture.length === 0 ?require("../../assets/icons/doctor.png"):{uri:"data:image/png;base64," + profilePicture}}
                            containerStyle={{alignSelf:"center",marginTop:20}}
                            size='large'
                            />
           
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:10}}>{`${firstname} ${lastname}`}</Text>
                    <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18,marginTop:2}}>{userManager.getUserType()}</Text>
                    <View style={{flex:1}}>
                    <Input
                        value={name}
                        placeholder={"Name"} 
                        inputStyle={{color:"black",height:42}}
                        containerStyle={{marginRight:2,marginLeft:2,marginTop:10}}
                        inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                        onChangeText={(text)=>{
                            setName(text)
                        }}
                    />
                    <Input
                    value={email}
                    placeholder={"Email"} 
                    inputStyle={{color:"black",height:42}}
                    containerStyle={{marginRight:2,marginLeft:2}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    onChangeText={(text)=>{
                        setEmail(text)
                    }}
                    errorMessage={validateEmail(email) === true || email.length === 0?'':"Invalid email address"}
                        errorStyle={{fontSize:scale(16)}}
                        autoCorrect={false}
                        keyboardType="email-address"
                    />
                   
                   <Input
                        value = {phone}
                        placeholder={"Phone Number"} 
                        inputStyle={{color:"black",height:42}}
                        containerStyle={{marginRight:2,marginLeft:2}}
                        inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                        onChangeText={(text)=>{
                                setPhoneNumber(text)
                        }}
                        autoCorrect={false}
                        keyboardType="phone-pad"
                        
                    />
                  <Dropdown
                    label="Role"
                    data={dropdownData}
                    value={role}
                    onChange={(e)=>{
                        console.log("role selected",e)
                        setRole(e)
                    }}
                    rippleColor="#595959"
                    elevation={2}
                    showLoader={false}
                    textInputStyle={{height:42,paddingTop:1,paddingBottom:1,backgroundColor:"white",marginLeft:10,marginRight:10,borderRadius:7,marginBottom:scale(10)}}
                />
                     
                    </View>
                </View>

                </KeyboardAvoidingView>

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
                                if(name !== undefined && name.length > 0 && name !== null&&
                                    email !== undefined && email.length > 0 && email !== null &&
                                    phone !== undefined && phone.length > 0 && phone !== null &&
                                    role !== null && role.length > 0)
                                 {
                                    const updatedUserProfile = props.userProfile;
                                    
                                    if(updatedUserProfile.hasOwnProperty('emergencyInformation')){
                                         updatedUserProfile.emergencyInformation['name'] = name;
                                        updatedUserProfile.emergencyInformation['email'] = email;
                                        updatedUserProfile.emergencyInformation['phone'] = phone;
                                        updatedUserProfile.emergencyInformation['role'] = role;
                                    }else{
                                        updatedUserProfile['emergencyInformation'] = {};
                                        updatedUserProfile.emergencyInformation['name'] = name;
                                        updatedUserProfile.emergencyInformation['email'] = email;
                                        updatedUserProfile.emergencyInformation['phone'] = phone;
                                        updatedUserProfile.emergencyInformation['role'] = role;
                                    }
                       
                                    console.log("updatedUserProfile",updatedUserProfile)

                            update_user_profile(updatedUserProfile,props.token).then(()=>{
                                store_user_information(updatedUserProfile)
                            }).catch(()=>{
                                setIsLoading(false)
                            }).finally(()=>{
                                props.navigation.goBack()
                            })
                                                setIsLoading(true)
                        }
                            
                        }}/>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#E5E1E6",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:2},
                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center",marginTop:10}}
                        title="Cancel"
                        titleStyle={{color:"black"}}
                        onPress={()=>props.navigation.goBack()}/>
                  
                    
            </View>
         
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
})(EmergencyInformationScreen)