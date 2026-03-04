<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class TypeApplication extends Model
{
    use HasFactory;
    protected $fillable = ['libelle'];
    public function projets()
    {
        return $this->belongsToMany(Projet::class,'projet_type_application','types_application_id','projet_id'  );
    }
}
