<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class DetailComposant extends Model
{
    use HasFactory;
    protected $fillable = ['chemin_gitlab', 'chemin_sonar', 'chemin_workspace', 'namespace', 'composant_id'];
    public function composant()
    {
        return $this->belongsTo(Composant::class);
    }
}
