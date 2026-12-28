from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import relationship

#TEAM

class TeamBase(BaseModel):
    teamName:str

class TeamCreate(TeamBase):
    pass

class TeamResponse(TeamBase):
    id:int
    model_config = ConfigDict(from_attributes=True)


#ROUTE

class RouteBase(BaseModel):
    route_name:str
    parking_spot:int
    team_id:int|None

class RouteCreate(RouteBase):
    pass

class RouteResponse(RouteBase):
    id:int
    route_name:str
    parking_spot:int | None
    team: TeamResponse | None = None

    model_config = ConfigDict(from_attributes=True)

#BAG

class BagsBase(BaseModel):
    numberBag:int
    #team_id:int
    route_id:int

class BagCreate(BagsBase):
    pass

class BagResponse(BagsBase):
    id:int
    bag_status:bool
    model_config = ConfigDict(from_attributes=True)
    #team: TeamResponse
    route: RouteResponse

class BeepedBagsResponse(BaseModel):
    count:int
    missing:int
    done_porcent:float
    bags:list[BagResponse] 
