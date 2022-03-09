import { View, Text,SafeAreaView,StyleSheet, Pressable } from 'react-native'
import React, { useEffect, useState } from 'react'
import CentreAIBack from '../../../../components/CentreAIBack'
import { store } from '../../../../redux'
import {Divider,Avatar,ListItem} from 'react-native-elements'
import { FlatGrid } from 'react-native-super-grid';
import { scale } from 'react-native-size-matters'
import { MyPatient } from '../../../../model/UserManagement/MyPatientProfile'
import { TouchableOpacity } from 'react-native-gesture-handler'
import { connect } from 'react-redux'
import { updateMyPatientProfile } from '../../../../redux/ProviderRedux/Patient/actions/actions'
import { alignSelf } from 'styled-system'
function MyPatientProfileScreen(props) {
  const [items, setItems] = useState([
    {  code: '#025259',title:'HISTORY',screen:'BiometricsScreen' },
    { code: '#007172',title: 'ANOMALIES',screen:'MyPatientAnomaliesScreen'},
    {  code: '#F29325',title:'TRENDS',screen:'MyPatientTrendsScreen' },
    { code: '#D94F04',title:'LIVEVIEW',screen:"DashboardScreens" },
   
  ]);
  const patient = new MyPatient(props.myPatientProfile)


  function GridParent(){

    return(
      <FlatGrid
      style={{flex:10}}
      itemDimension={130}
      scrollEnabled={false}
      data={items}
      renderItem={({ item }) => (
        <TouchableOpacity onPressOut={()=>{
          props.navigation.navigate(`${item.screen}`)

        }}>
              <View style={[styles.itemContainer, { backgroundColor: item.code }]}>
              <View style={{flexDirection: 'row',flex:1, justifyContent: 'center', alignItems: 'center'}}>
                <Text adjustsFontSizeToFit={true} numberOfLines={1} style={{color:'white',fontSize:scale(18),fontWeight:'700'}}>{item.title}</Text>
              </View>
          </View>
        </TouchableOpacity>
       )
    }
    />
    )
  }
 
  function MyPatientMenu(){
    const menuIcons = [
      {
        source: require("../../../../assets/icons/chatting.png"),
        type:'message'
      },
      {
        source: require("../../../../assets/icons/report.png"),
        type:'reports'
      },
      {
        source: require("../../../../assets/icons/draft.png"),
        type:'notes'
      }
    ]
    return(
      <View style={{flex:1,alignSelf:'center',flexDirection:'row',alignItems:'center',justifyContent:'center',width:'100%',alignContent:'center'}}>
          {
            menuIcons.map((v,i)=>{
              return(
                  <TouchableOpacity style={{padding:'5%'}}>
                      <View style={{alignItems:'center'}}>
                              <Avatar 
                          source={v.source}
                          containerStyle={{}}

                          size='small'
                          avatarStyle={{
                            resizeMode:'contain',
                            flex:1
                          }}
                      
                        
                        />    
                        <Text style={{color:'white',fontSize:scale(12),textAlign:'center',width:'100%'}}>{v.type}</Text>
                      </View>
                  </TouchableOpacity>
              )
            })
          }
           
      </View>
    )
  }
  return (
    <View style={{flex:1,backgroundColor:"#000000"}}>
           <SafeAreaView style={{flex:1,alignItems:'center'}} >
           <CentreAIBack navigation ={props.navigation}/>

              <View style={{flex:0.6,alignItems:'center',width:'100%',marginTop:'-7%'}}>
                <Avatar 
                        rounded
                        source={typeof patient.getProfilePicture() === "string" &&  patient.getProfilePicture().length > 0?{uri:"data:image/png;base64," +  patient.getProfilePicture()}:require("../../../../assets/icons/dummy_profile_pic.png")}
                        containerStyle={{}}
                        size='large'
                        />    
                  <View style={{marginTop:'4%',flex:1,alignItems:'center'}}>
                    <Text style={{color:'white',fontSize:scale(20),fontWeight:'900'}}>{`${patient.getFirstName()}`} {`${patient.getLastName()}`}</Text>       
                      <Text style={{color:'white',marginTop:scale(5),fontSize:scale(16)}}>{`${patient.getCountryName()},${patient.getZipcode()}`}</Text>       
                  </View>
                  <MyPatientMenu/>
                </View>
              <GridParent/>
            </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  gridView: {
    marginTop: 10,
    flex: 1,
  },
  itemContainer: {
    justifyContent: 'flex-end',
    borderRadius: 5,
    padding: 10,
    height: 150,
  },
  itemName: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  itemCode: {
    fontWeight: '600',
    fontSize: 12,
    color: '#fff',
  },
});
const mapStateToProps = state => ({
  myPatientProfile:state.myPatientReducer.myPatientProfile
})

export default connect(mapStateToProps,{
  updateMyPatientProfile
})(MyPatientProfileScreen)